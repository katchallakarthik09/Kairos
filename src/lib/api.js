import { executeBehaviorTree } from './behaviorTree';

/**
 * Backend Flow (FINAL)
 * User Input -> API Route -> Behavior Tree -> Claude API -> Validation -> TTS
 */
export async function handleUserMessage(message, sessionState) {
  // Step 1: Run Behavior Tree
  const btResult = await executeBehaviorTree(message, sessionState);
  
  // Step 2: Call LLM (Stubbed)
  console.log("Calling LLM with Mode:", btResult.mode);
  
  // Real implementation would interact with Claude / Local LLM here
  
  return {
    success: true,
    mode: btResult.mode,
    // Stubbed response
    text: "This is a simulated response strictly following the behavior tree.",
    audioUrl: null // ElevenLabs stub
  };
}
