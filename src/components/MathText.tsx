/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import katex from 'katex';

interface MathTextProps {
  math?: string;   // Pure LaTeX formula
  text?: string;   // Mixed text containing $inline$ or $$block$$ formulas
  block?: boolean; // If math is provided, whether to render as a display block (displayMode: true)
}

export default function MathText({ math, text, block = false }: MathTextProps) {
  if (math !== undefined) {
    try {
      const html = katex.renderToString(math, {
        displayMode: block,
        throwOnError: false,
      });
      return <span dangerouslySetInnerHTML={{ __html: html }} className={block ? "block text-center my-2" : "inline-block align-middle font-serif text-slate-900"} />;
    } catch (err) {
      return block ? <pre className="text-rose-600 my-2 text-center">{math}</pre> : <code>{math}</code>;
    }
  }

  if (text !== undefined) {
    // Parse mixed content with $$...$$ and $...$
    // Split by block first
    const blocks = text.split(/(\$\$.*?\$\$)/gs);
    
    return (
      <>
        {blocks.map((blockPart, bIdx) => {
          if (blockPart.startsWith('$$') && blockPart.endsWith('$$')) {
            const mathContent = blockPart.slice(2, -2).trim();
            try {
              const html = katex.renderToString(mathContent, { displayMode: true, throwOnError: false });
              return (
                <div 
                  key={`math-block-${bIdx}`} 
                  dangerouslySetInnerHTML={{ __html: html }} 
                  className="my-2.5 overflow-x-auto text-center py-2 bg-slate-50/55 rounded-xl border border-slate-100/60"
                />
              );
            } catch (err) {
              return <pre key={bIdx} className="text-rose-600 font-mono text-xs my-1 text-center">{mathContent}</pre>;
            }
          }
          
          // Process inline $...$
          const inlines = blockPart.split(/(\$.*?\$)/g);
          return (
            <span key={`block-elem-${bIdx}`}>
              {inlines.map((part, pIdx) => {
                if (part.startsWith('$') && part.endsWith('$')) {
                  const mathContent = part.slice(1, -1).trim();
                  try {
                    const html = katex.renderToString(mathContent, { displayMode: false, throwOnError: false });
                    return (
                      <span 
                        key={`math-inline-${pIdx}`} 
                        dangerouslySetInnerHTML={{ __html: html }} 
                        className="inline-block px-1 align-middle font-serif text-slate-900"
                      />
                    );
                  } catch (err) {
                    return <code key={pIdx} className="bg-slate-100 text-rose-500 px-1 py-0.5 rounded text-[11px] font-mono">{mathContent}</code>;
                  }
                }
                return part;
              })}
            </span>
          );
        })}
      </>
    );
  }

  return null;
}
