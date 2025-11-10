
import React, { useState, useCallback } from 'react';
import { PipelineStep } from './types';
import { generatePipelineScript } from './services/geminiService';
import Step from './components/Step';
import CodeBlock from './components/CodeBlock';
import { SparklesIcon, DnaIcon, WarningIcon } from './components/icons';

const pipelineSteps: PipelineStep[] = [
  {
    id: 1,
    title: 'Prepare Reference Genome (GRCh38)',
    description: "Download the GRCh38 human reference genome FASTA file and index it using 'samtools faidx' and 'bwa index'. This is crucial for alignment and variant calling.",
  },
  {
    id: 2,
    title: 'Simulate Initial FASTQ Reads',
    description: "Generate an initial set of synthetic paired-end FASTQ reads from the provided input genome file using 'wgsim'. These reads will be used as input for the alignment step.",
  },
  {
    id: 3,
    title: 'Align Reads to GRCh38',
    description: "Align the simulated paired-end FASTQ reads to the prepared GRCh38 reference genome using 'bwa mem'. The output will be a SAM/BAM file, which is then sorted and indexed using 'samtools'.",
  },
  {
    id: 4,
    title: 'Call Variants (VCF Generation)',
    description: "Perform variant calling from the aligned and sorted BAM file using 'samtools mpileup' and 'bcftools call' to generate a VCF (Variant Call Format) file.",
  },
  {
    id: 5,
    title: 'Annotate VCF with GRCh38',
    description: "The generated VCF file is annotated by its coordinates against GRCh38. This step conceptually fulfills the 'notation with GRCh38' requirement.",
  },
  {
    id: 6,
    title: 'Generate Consensus FASTA',
    description: "Create a new consensus FASTA genome by applying the variants from the VCF file to the GRCh38 reference genome using 'bcftools consensus'.",
  },
  {
    id: 7,
    title: 'Simulate Final FASTQ Reads',
    description: "Generate the final set of synthetic paired-end FASTQ reads from the newly created consensus FASTA genome using 'wgsim'.",
  },
  {
    id: 8,
    title: 'Final Summary',
    description: 'The script will conclude by providing a summary of the entire process, including the paths to all generated output files.',
  },
];


const App: React.FC = () => {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [generatedScript, setGeneratedScript] = useState<string>('');
  const [generatedSummary, setGeneratedSummary] = useState<string>('');
  const [error, setError] = useState<string>('');

  const handleGenerateScript = useCallback(async () => {
    setIsLoading(true);
    setError('');
    setGeneratedScript('');
    setGeneratedSummary('');
    try {
      const { script, summary } = await generatePipelineScript(pipelineSteps);
      setGeneratedScript(script);
      setGeneratedSummary(summary);
    } catch (err) {
      console.error(err);
      setError('Failed to generate the pipeline script. Please ensure your API key is configured correctly and try again.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 font-sans">
      <main className="max-w-4xl mx-auto px-4 py-8 sm:py-12">
        <header className="text-center mb-10">
          <div className="flex items-center justify-center gap-4 mb-4">
            <DnaIcon className="h-10 w-10 text-cyan-400" />
            <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-teal-500">
              Bioinformatics Pipeline Generator
            </h1>
          </div>
          <p className="text-lg text-slate-400">
            Generate a complete bash script for a genomics workflow using the power of Gemini.
          </p>
        </header>

        <section className="bg-slate-800/50 rounded-xl p-6 border border-slate-700 shadow-lg">
          <h2 className="text-2xl font-semibold mb-6 text-teal-400">Workflow Steps</h2>
          <div className="space-y-4">
            {pipelineSteps.map((step) => (
              <Step key={step.id} step={step} />
            ))}
          </div>
        </section>

        <div className="text-center my-8">
          <button
            onClick={handleGenerateScript}
            disabled={isLoading}
            className="inline-flex items-center justify-center px-8 py-3 bg-teal-600 text-white font-bold rounded-lg shadow-lg hover:bg-teal-500 disabled:bg-slate-600 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Generating...
              </>
            ) : (
              <>
                <SparklesIcon className="w-5 h-5 mr-2" />
                Generate Pipeline Script
              </>
            )}
          </button>
        </div>
        
        {error && (
            <div className="bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg relative flex items-start gap-3" role="alert">
                <WarningIcon className="w-6 h-6 flex-shrink-0 mt-0.5" />
                <div>
                    <strong className="font-bold">Error: </strong>
                    <span className="block sm:inline">{error}</span>
                </div>
            </div>
        )}

        {generatedScript && (
            <div className="mt-10 space-y-8">
              <div>
                <h3 className="text-2xl font-semibold mb-4 text-teal-400">Generated Bash Script</h3>
                <CodeBlock script={generatedScript} />
              </div>
              <div>
                <h3 className="text-2xl font-semibold mb-4 text-teal-400">Process Summary</h3>
                 <div className="prose prose-invert prose-p:text-slate-300 prose-li:text-slate-300 prose-strong:text-teal-400 bg-slate-800/50 rounded-xl p-6 border border-slate-700">
                   {generatedSummary.split('\n').map((line, i) => {
                       if (line.startsWith('* ')) {
                           return <li key={i} className="ml-4">{line.substring(2)}</li>;
                       }
                       if (line.startsWith('### ')) {
                            return <h3 key={i} className="text-xl font-bold text-teal-400 !mt-4 !mb-2">{line.substring(4)}</h3>
                       }
                       return <p key={i}>{line}</p>
                   })}
                 </div>
              </div>
            </div>
        )}

      </main>
      <footer className="text-center py-6 text-slate-500 text-sm">
        <p>Powered by Google Gemini & React. Built by a world-class senior frontend engineer.</p>
      </footer>
    </div>
  );
};

export default App;
