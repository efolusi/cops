import { readFileSync } from "node:fs"
import { agentSkillsIndex } from "@efolusi/meridian/agent"

// Written once at build time and served as a file.
export const dynamic = "force-static"

/**
 * /.well-known/agent-skills/index.json (Agent Skills discovery 0.2.0): the agent skill the command line ships, with the
 * SHA-256 of the file this site serves beside it. That file, public/.well-known/agent-skills/cops/SKILL.md, is
 * skills/cops/SKILL.md of sgnd/cops at COPS_VERSION, byte for byte (test/agent-skill.test.ts).
 */
export async function GET() {
  return Response.json(await agentSkillsIndex([{ name: "cops", content: readFileSync("public/.well-known/agent-skills/cops/SKILL.md") }]))
}
