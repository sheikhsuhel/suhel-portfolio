// Only render a small Markdown subset. Model text is never used as HTML,
// a link destination, an image, a component name or a style.
function inline(text: string) {
  return text.split(/(\*\*[^*\n]+\*\*|`[^`\n]+`)/g).map((part,i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length>4) return <strong key={i}>{part.slice(2,-2)}</strong>;
    if (part.startsWith("`") && part.endsWith("`") && part.length>2) return <code key={i}>{part.slice(1,-1)}</code>;
    return part;
  });
}

export function ChatAnswer({text}: {text:string}) {
  const blocks = text.split(/```/);
  return <div className="chat-bubble">{blocks.map((block,index) => {
    if (index % 2) return <pre key={index} tabIndex={0}><code>{block.replace(/^[\w-]*\r?\n/,"").trimEnd()}</code></pre>;
    return block.trim().split(/\n\s*\n/).filter(Boolean).map((part,n) => {
      const lines = part.split("\n");
      const key = index+"-"+n;
      if (lines.every(line=>/^\s*[-*] /.test(line))) {
        return <ul key={key}>{lines.map((line,i) => <li key={i}>{inline(line.replace(/^\s*[-*] /,""))}</li>)}</ul>;
      }
      if (lines.every(line=>/^\s*\d+\. /.test(line))) {
        return <ol key={key}>{lines.map((line,i) => <li key={i}>{inline(line.replace(/^\s*\d+\. /,""))}</li>)}</ol>;
      }
      return <p key={key}>{inline(part)}</p>;
    });
  })}</div>;
}
