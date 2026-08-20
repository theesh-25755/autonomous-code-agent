import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { App } from 'octokit';
import { generateObject } from 'ai';
import { google } from '@ai-sdk/google';
import { z } from 'zod';

// 1. Authenticate as your GitHub App
const app = new App({
  appId: process.env.GITHUB_APP_ID!,
  privateKey: process.env.GITHUB_PRIVATE_KEY!,
});

function verifySignature(req: Request, payload: string, signature: string | null) {
  const secret = process.env.GITHUB_WEBHOOK_SECRET;
  if (!secret || !signature) return false;
  const hmac = crypto.createHmac('sha256', secret);
  const digest = 'sha256=' + hmac.update(payload).digest('hex');
  return crypto.timingSafeEqual(Buffer.from(digest), Buffer.from(signature));
}

export async function POST(req: Request) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get('x-hub-signature-256');

    if (!verifySignature(req, rawBody, signature)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = JSON.parse(rawBody);
    
    // 2. Only run the AI if a PR is opened or synchronized (updated)
    if (body.action === 'opened' || body.action === 'synchronize') {
      const prNumber = body.pull_request.number;
      const repoName = body.repository.name;
      const owner = body.repository.owner.login;
      const installationId = body.installation.id;

      // Get an authenticated GitHub client for this specific repository
      const octokit = await app.getInstallationOctokit(installationId);

      // 3. Fetch the code diff (the lines that changed)
      const { data: diff } = await octokit.rest.pulls.get({
        owner,
        repo: repoName,
        pull_number: prNumber,
        mediaType: { format: 'diff' },
      });

      // 4. Send the code to Google Gemini for review
      const { object: review } = await generateObject({
        // We are using the Vercel AI SDK to call your free Google model
        model: google('gemini-2.5-flash'),
        system: "You are an expert senior software engineer. Review the provided git diff for bugs, performance issues, or security flaws. Only provide actionable, professional feedback.",
        prompt: `Review this code diff:\n\n${diff}`,
        // We use Zod to force Gemini to return strict JSON data so our app doesn't break
        schema: z.object({
          summary: z.string().describe("A brief 1-2 sentence summary of the review."),
          issuesFound: z.boolean(),
          comments: z.array(z.object({
            body: z.string().describe("The specific feedback for the code."),
          }))
        })
      });

      // 5. Post the AI's review to the GitHub PR
      if (review.issuesFound && review.comments.length > 0) {
        let reviewBody = `### AI Code Review Summary\n${review.summary}\n\n`;
        review.comments.forEach(comment => {
          reviewBody += `- ${comment.body}\n`;
        });

        await octokit.rest.issues.createComment({
          owner,
          repo: repoName,
          issue_number: prNumber,
          body: reviewBody,
        });
      } else {
         await octokit.rest.issues.createComment({
          owner,
          repo: repoName,
          issue_number: prNumber,
          body: "### AI Code Review\nEverything looks good! No major issues found.",
        });
      }
    }

    return NextResponse.json({ message: 'Success' }, { status: 200 });
  } catch (error) {
    console.error('Webhook Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}