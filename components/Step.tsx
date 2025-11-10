
import React from 'react';
import { PipelineStep } from '../types';

interface StepProps {
  step: PipelineStep;
}

const Step: React.FC<StepProps> = ({ step }) => {
  return (
    <div className="flex items-start p-4 bg-slate-900/70 rounded-lg border border-slate-700/50 transition-shadow hover:shadow-cyan-500/10">
      <div className="flex-shrink-0 flex items-center justify-center h-8 w-8 rounded-full bg-slate-700 text-teal-400 font-bold mr-4">
        {step.id}
      </div>
      <div>
        <h3 className="font-semibold text-slate-100">{step.title}</h3>
        <p className="text-slate-400 text-sm">{step.description}</p>
      </div>
    </div>
  );
};

export default Step;
