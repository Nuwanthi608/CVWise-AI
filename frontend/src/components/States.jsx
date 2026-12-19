import Icon from "./Icon";

export function ErrorState({ message, onRetry }) {
  return (
    <div className="state state-error" role="alert">
      <Icon name="alert" size={28} />
      <h3>Something went wrong</h3>
      <p>{message}</p>
      {onRetry && <button className="btn btn-ghost" onClick={onRetry}>Try again</button>}
    </div>
  );
}

export function Loading({ label = "Loading..." }) {
  return (
    <div className="state" role="status">
      <span className="spinner" />
      <p>{label}</p>
    </div>
  );
}
