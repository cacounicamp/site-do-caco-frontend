import ReactMarkdown from 'react-markdown';

export function WarningPreview({ markdownText, severityLevel }) {
  if (!markdownText) return null;

  const getSeverityStyles = () => {
    switch (severityLevel) {
      case 'CRITICAL':
        return 'bg-gray-200 border-gray-900 text-gray-950';
      case 'HIGH':
        return 'bg-red-100 border-red-400 text-red-950';
      case 'MEDIUM':
        return 'bg-yellow-100 border-yellow-400 text-yellow-950';
      default:
        return 'bg-blue-100 border-blue-400 text-blue-950';
    }
  };

  return (
    <div>
      <label className="block text-sm font-medium mb-2">
        Preview
      </label>
      <div className={`rounded-lg border-2 p-4 ${getSeverityStyles()}`}>
        <div className="prose prose-sm max-w-none [&_a]:text-primary [&_a]:font-semibold [&_a]:hover:underline">
          <ReactMarkdown>{markdownText}</ReactMarkdown>
        </div>
      </div>
    </div>
  );
}
