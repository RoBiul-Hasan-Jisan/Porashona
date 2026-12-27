import katex from "katex";
export const Formula = ({ tex }: { tex: string }) =>
  <div className="overflow-x-auto rounded-lg bg-surface-2 px-4 py-2" dangerouslySetInnerHTML={{ __html: katex.renderToString(tex, { displayMode: true, throwOnError: false }) }} />;
