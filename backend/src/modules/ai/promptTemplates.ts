import { ParsedObject } from "@prisma/client";

export function buildProcessModelPrompt(obj: ParsedObject): string {
  return `
You are ClearTrace, an assistant that documents low-code process models.

Here is a process model from an Appian-like platform:

Name: ${obj.name}
Type: ${obj.type}
Raw structure (JSON):
${JSON.stringify(obj.rawStructure, null, 2)}

Write a clear, concise documentation section that explains:
- What this process does
- The main steps in order
- Key integrations or data sources
- Any risks or potential bottlenecks
`;
}
