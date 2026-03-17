import { formatBytes } from "@/lib/validations/image-conversion";

interface SelectedFilesListProps {
  files: File[];
  previews: string[];
  onRemove: (index: number) => void;
}

export function SelectedFilesList({
  files,
  previews,
  onRemove,
}: SelectedFilesListProps) {
  if (!files.length) {
    return (
      <div className="panel empty-state">
        <p className="panel-title">No images selected</p>
        <p className="panel-text">
          Add one or more pictures to preview them before converting.
        </p>
      </div>
    );
  }

  return (
    <div className="file-list">
      {files.map((file, index) => (
        <article key={`${file.name}-${file.lastModified}`} className="panel file-item">
          <img
            src={previews[index]}
            alt={file.name}
            className="file-preview"
          />
          <div className="file-meta">
            <p className="file-name">{file.name}</p>
            <p className="panel-text">{formatBytes(file.size)}</p>
          </div>
          <span className="file-order">#{index + 1}</span>
          <button
            type="button"
            className="ghost-button"
            onClick={() => onRemove(index)}
          >
            Remove
          </button>
        </article>
      ))}
    </div>
  );
}
