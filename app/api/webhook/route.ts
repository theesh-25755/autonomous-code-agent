import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { App } from 'octokit';
import { generateObject } from 'ai';
import { google } from '@ai-sdk/google';
import { z } from 'zod';
import { createClient } from '@supabase/supabase-js';

// 1. Authenticate as your GitHub App
const app = new App({
  appId: process.env.GITHUB_APP_ID!,
  privateKey: process.env.GITHUB_PRIVATE_KEY!,
});

// Initialize Supabase Client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = createClient(supabaseUrl, supabaseKey);

function verifySignature(req: Request, payload: string, signature: string | null) {
  const secret = process.env.GITHUB_WEBHOOK_SECRET;
  if (!secret || !signature) return false;
  const hmac = crypto.createHmac('sha256', secret);
  const digest = 'sha256=' + hmac.update(payload).digest('hex');
  
  try {
    return crypto.timingSafeEqual(Buffer.from(digest), Buffer.from(signature));
  } catch (e) {
    return false;
  }
}

export async function POST(req: Request) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get('x-hub-signature-256');
    const event = req.headers.get('x-github-event');

    if (!verifySignature(req, rawBody, signature)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = JSON.parse(rawBody);
    
    // Only run if it's a pull request being opened or updated
    if (event === 'pull_request' && (body.action === 'opened' || body.action === 'synchronize')) {
      const prNumber = body.pull_request.number;
      const prTitle = body.pull_request.title;
      const repoName = body.repository.name;
      const owner = body.repository.owner.login;
      const installationId = body.installation.id;

      const octokit = await app.getInstallationOctokit(installationId);

      const { data: diff } = await octokit.rest.pulls.get({
        owner,
        repo: repoName,
        pull_number: prNumber,
        mediaType: { format: 'diff' },
      });

      const { object: review } = await generateObject({
        model: google('gemini-3.6-flash'),
        system: "You are an expert senior software engineer. Review the provided git diff for bugs, performance issues, or security flaws. Only provide actionable, professional feedback.",
        prompt: `Review this code diff:\n\n${diff}`,
        schema: z.object({
          summary: z.string().describe("A brief 1-2 sentence summary of the review."),
          issuesFound: z.boolean(),
          comments: z.array(z.object({
            body: z.string().describe("The specific feedback for the code."),
          }))
        })
      });

      // Post to GitHub
      if (review.issuesFound && review.comments.length > 0) {
        let reviewBody = `### AI Code Review Summary\n${review.summary}\n\n`;
        review.comments.forEach(comment => {
          reviewBody += `- ${comment.body}\n`;
        });

        await octokit.rest.issues.createComment({
          owner, repo: repoName, issue_number: prNumber, body: reviewBody,
        });
      } else {
         await octokit.rest.issues.createComment({
          owner, repo: repoName, issue_number: prNumber, body: "### AI Code Review\nEverything looks good! No major issues found.",
        });
      }

      // 2. NEW: Save the results to Supabase
      const { error: dbError } = await supabase
        .from('reviews')
        .insert([{
          pr_number: `#${prNumber}`,
          pr_title: prTitle,
          status: review.issuesFound ? 'Issues Found' : 'Passed',
          bugs_found: review.comments.length,
          summary: review.summary
        }]);

      if (dbError) {
        console.error("Supabase Insert Error:", dbError);
      } else {
        console.log("Successfully saved review to Supabase!");
      }
    }

    return NextResponse.json({ message: 'Success' }, { status: 200 });
  } catch (error) {
    console.error('Webhook Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}