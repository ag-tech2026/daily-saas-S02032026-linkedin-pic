import { processCreditPurchase } from "./billing";
import { runAiAnalysis } from "./ai-analysis";

export const functions = [processCreditPurchase, runAiAnalysis];
