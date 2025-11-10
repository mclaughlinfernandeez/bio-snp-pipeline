
import { GoogleGenAI } from "@google/genai";
import { PipelineStep } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

function buildPrompt(steps: PipelineStep[]): string {
  const stepsString = steps.map(step => `${step.id}. **${step.title}:** ${step.description}`).join('\n');

  return `
You are an expert bioinformatics script generator. Based on the following 8 steps, create a complete, executable bash script that performs a genomics workflow.

**Script Requirements:**
1.  **Start with \`#!/bin/bash\` and \`set -euo pipefail\`** for robustness and error handling.
2.  **Use descriptive variables** for all file names, directories, and reference genome URLs. This makes the script easy to read and modify.
3.  **Include \`echo\` statements** with color codes to print the current step to the console, providing clear progress updates.
4.  **Add comments** to explain complex commands or important sections.
5.  **Organize the script logically** into sections corresponding to the provided steps.
6.  **The initial input genome file path is '/content/Copy of genome_Caustin_McLaughlin_Full_20131024071559.txt'.** Use this in the script.
7.  **For downloading the reference genome, use a reliable source like Ensembl.** For this demo, use a direct FTP link to the GRCh38 primary assembly FASTA file.
8.  **Assume all required tools (samtools, bwa, wgsim, bcftools) are installed** and available in the system's PATH.

**Workflow Steps:**
${stepsString}

**Output Format:**
Please provide your response in two parts, separated by a unique delimiter \`---SUMMARY---\`.
- **Part 1:** The complete, raw bash script, ready to be copied and executed.
- **Part 2:** A concise, user-friendly summary of the entire process, written in markdown. This summary should explain what was done and list the key output files. This part will be displayed separately in the UI.
  `;
}

export const generatePipelineScript = async (steps: PipelineStep[]): Promise<{ script: string; summary: string }> => {
  const prompt = buildPrompt(steps);
  
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
  });

  const fullResponse = response.text;
  
  if (!fullResponse || !fullResponse.includes('---SUMMARY---')) {
    throw new Error('Invalid response format from Gemini API');
  }

  const [script, summary] = fullResponse.split('---SUMMARY---');

  // Clean up the script part from markdown fences
  const cleanedScript = script
    .replace(/^```bash\s*/, '')
    .replace(/```\s*$/, '')
    .trim();

  return {
    script: cleanedScript,
    summary: summary.trim(),
  };
};
