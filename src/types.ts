/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type PlaygroundType = 'random-process' | 'lln' | 'clt' | 'convergence' | 'markov';

export interface ProofResponse {
  title: string;
  chatReply?: string; // Concise, warm, tailored answer to the user's specific prompt
  proofMarkdown: string;
  behaviorExplanation: string;
  realWorldMapping: string;
  theoremsRelation: {
    nodes: Array<{
      id: string;
      label: string;
      type: string;
      description: string;
    }>;
    links: Array<{
      source: string;
      target: string;
      type: string;
    }>;
  };
  suggestedSimulation: {
    playgroundType: string;
    simulationDescription: string;
    recommendedParams?: {
      sampleSize?: number;
      distribution?: string;
      parameterValue?: number;
    };
  };
}

export type DistributionType = 'uniform' | 'exponential' | 'bernoulli' | 'bimodal' | 'normal';

export interface SimulationResult {
  step: number;
  value: number;
  runningMean: number;
  runningVariance: number;
}
