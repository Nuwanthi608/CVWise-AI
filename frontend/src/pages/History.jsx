import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Icon from "../components/Icon";
import ConfirmDialog from "../components/ConfirmDialog";
import { ErrorState, Loading } from "../components/States";
import { deleteReview, errorMessage, listReviews } from "../api";
import { formatDateTime, scoreBand } from "../utils";
import "../features.css";

export default function History() {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [notice, setNotice] = useState("");
  const [selected, setSelected] = useState([]); // up to 2 review ids for comparing

  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    listReviews(page)
      .then((d) => !cancelled && setData(d))
      .catch((e) => !cancelled && setError(errorMessage(e)));
    return () => { cancelled = true; };
  }, [page, attempt]);

  // Resets to the loading state, then fetches again (optionally on another page)
  const reload = (nextPage = page) => {
    setError("");
    setData(null);
    if (nextPage === page) setAttempt((n) => n + 1); else setPage(nextPage);
  };

  const toggleSelected = (id) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : s.length >= 2 ? s : [...s, id]));

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await deleteReview(toDelete.id);
      setNotice("Review deleted.");
      setSelected((s) => s.filter((x) => x !== toDelete.id));
      const wasLastOnPage = data.reviews.length === 1 && page > 1;
      setToDelete(null);
      reload(wasLastOnPage ? page - 1 : page);
    } catch (e) {
      setToDelete(null);
      setError(errorMessage(e));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="container page">
      <div className="page-head">
        <div>
          <h1>Review history</h1>
          <p className="muted">Every saved review, newest first. Tick two reviews to compare them.</p>
        </div>
        <Link to="/review" className="btn btn-primary"><Icon name="plus" size={18} /> New review</Link>
      </div>

      {notice && <div className="alert alert-ok" role="status"><Icon name="check" size={18} /> {notice}</div>}

      {selected.length > 0 && (
        <div className="cmp-bar" role="status">
          <span>{selected.length === 1 ? "Select one more review to compare." : "2 reviews selected."}</span>
          <div className="cmp-bar-actions">
            <button className="btn btn-outline btn-sm" onClick={() => setSelected([])}>Clear</button>
            <button
              className="btn btn-primary btn-sm"
              disabled={selected.length !== 2}
              onClick={() => navigate(`/compare?a=${selected[0]}&b=${selected[1]}`)}
            >
              <Icon name="trend" size={16} /> Compare
            </button>
          </div>
        </div>
      )}

      {error ? (
        <ErrorState message={error} onRetry={() => reload()} />
      ) : !data ? (
        <Loading label="Loading reviews" />
      ) : data.reviews.length === 0 ? (
        <div className="state">
          <span className="icon-box"><Icon name="history" /></span>
          <h3>No reviews yet</h3>
          <p>Your saved resume reviews will appear here.</p>
          <Link to="/review" className="btn btn-primary">Review your first resume</Link>
        </div>
      ) : (
        <>
          <ul className="history">
            {data.reviews.map((r) => {
              const checked = selected.includes(r.id);
              return (
                <li className="card history-row" key={r.id}>
                  <span className={`badge badge-${scoreBand(r.score).key} badge-lg`}>{r.score}</span>
                  <div className="history-main">
                    <strong>{r.candidate_name || "Unnamed candidate"}</strong>
                    <small>{formatDateTime(r.created_at)} · {r.source_type === "pdf" ? r.original_filename || "PDF upload" : "Pasted text"}</small>
                  </div>
                  <div className="row-actions">
                    <label className="cmp-pick">
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={!checked && selected.length >= 2}
                        onChange={() => toggleSelected(r.id)}
                      />
                      Compare
                    </label>
                    <Link to={`/reviews/${r.id}`} className="btn btn-outline btn-sm"><Icon name="eye" size={16} /> View details</Link>
                    <button className="btn btn-ghost-danger btn-sm" onClick={() => { setNotice(""); setToDelete(r); }}>
                      <Icon name="trash" size={16} /> Delete
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>

          {data.pagination.totalPages > 1 && (
            <div className="pager">
              <button className="btn btn-outline btn-sm" disabled={page <= 1} onClick={() => reload(page - 1)}>Previous</button>
              <span>Page {data.pagination.page} of {data.pagination.totalPages}</span>
              <button className="btn btn-outline btn-sm" disabled={page >= data.pagination.totalPages} onClick={() => reload(page + 1)}>Next</button>
            </div>
          )}
        </>
      )}

      {toDelete && (
        <ConfirmDialog
          title="Delete this review?"
          message={`The review for ${toDelete.candidate_name || "this candidate"} will be permanently removed. This cannot be undone.`}
          confirmLabel="Delete review"
          busy={deleting}
          onConfirm={confirmDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </div>
  );
}