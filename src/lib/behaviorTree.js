/**
 * Behavior Tree (Core Logic)
 * Maps user input states to mentor response modes
 */

export function mapIntentToMode(input) {
  let mode = "standard";
  
  // Dummy logic matching user provided specification
  if (input.isVague) mode = "probe";
  if (input.isStrongIdea) mode = "challenge";
  if (input.isConfused) mode = "support";
  
  return mode;
}

export const executeBehaviorTree = async (input, sessionState) => {
  const parsedInput = {
    text: input,
    isVague: input.length < 15,
    isStrongIdea: input.toLowerCase().includes("disrupt") || input.toLowerCase().includes("revolutionize"),
    isConfused: input.includes("?") || input.toLowerCase().includes("don't know")
  };

  const mode = mapIntentToMode(parsedInput);
  
  return {
    mode,
    promptInjection: `SYSTEM: Enter ${mode} mode. Do not agree. Question the premise.`,
    metrics: { PFS: 0.85, UDS: 0.3 }
  };
};
