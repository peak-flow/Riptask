import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { title, description, apiKey } = await req.json();

    if (!apiKey) {
      return NextResponse.json(
        { error: "API key is required" },
        { status: 400 }
      );
    }

    if (!title) {
      return NextResponse.json(
        { error: "Task title is required" },
        { status: 400 }
      );
    }

    const prompt = `You are a project management expert. Break down the following task into 4-8 specific, actionable micro-tasks that can each be completed independently.

Task: ${title}
${description ? `Description: ${description}` : ""}

Respond ONLY with a JSON array of objects, each with "title" and "description" fields. The titles should be concise action items. The descriptions should be 1-2 sentences explaining what needs to be done. Make sure the micro-tasks are concrete, specific, and small enough to be completed in one sitting.

Example format:
[
  {"title": "Set up database schema", "description": "Create the SQL migration file with the required tables and relationships."},
  {"title": "Write unit tests", "description": "Add test cases for the core business logic functions."}
]

Respond with ONLY the JSON array, no other text.`;

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1024,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const message =
        response.status === 401
          ? "Invalid API key. Please check your Anthropic API key."
          : errorData?.error?.message || `API error: ${response.status}`;
      return NextResponse.json({ error: message }, { status: response.status });
    }

    const data = await response.json();
    const text = data.content?.[0]?.text || "";

    // Extract JSON array from the response
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      return NextResponse.json(
        { error: "Failed to parse AI response" },
        { status: 500 }
      );
    }

    const subtasks = JSON.parse(jsonMatch[0]);

    return NextResponse.json({ subtasks });
  } catch (error) {
    console.error("AI breakdown error:", error);
    return NextResponse.json(
      { error: "Failed to process request" },
      { status: 500 }
    );
  }
}
