import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface DetailBodyProps {
  title: string;
  content: string;
  description?: string;
}

export function DetailBody({ title, content, description }: DetailBodyProps) {
  // Imported Markdown often repeats the title already rendered by the page.
  const markdown = content?.trim() || "";
  const heading = markdown.match(/^#{1,6}[ \t]+([^\r\n]+)/);
  const body = heading && heading[1].trim() === title.trim()
    ? markdown.slice(heading[0].length).trimStart()
    : markdown;

  return (
    <div className="post-detail-body">
      {body ? (
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{body}</ReactMarkdown>
      ) : (
        <p>{description || "No description available."}</p>
      )}
    </div>
  );
}
