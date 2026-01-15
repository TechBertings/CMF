import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabaseClient";

export default function CustomerFileList() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchRecords = async () => {
    setLoading(true);
    setError(null);

    const { data, error } = await supabase
      .from("Details")
      .select("*")
      .order("id", { ascending: false });

    if (error) setError(error.message);
    else setRecords(data || []);

    setLoading(false);
  };

  useEffect(() => {
    fetchRecords();
  }, []);

  return (
    <div style={{ padding: "24px", maxWidth: "900px", margin: "0 auto" }}>
      <h1 style={{ fontSize: "24px", fontWeight: "bold", marginBottom: "16px" }}>
        Saved Customer Files
      </h1>

      <button
        onClick={fetchRecords}
        style={{
          padding: "8px 16px",
          background: "#2563eb",
          color: "white",
          border: "none",
          borderRadius: "6px",
          cursor: "pointer",
          marginBottom: "16px",
        }}
      >
        Refresh
      </button>

      {loading && <p>Loading...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      <div style={{ display: "grid", gap: "16px" }}>
        {records.map((rec) => (
          <div
            key={rec.id}
            style={{
              border: "1px solid #ddd",
              padding: "16px",
              borderRadius: "8px",
              background: "white",
              boxShadow: "0 1px 2px rgba(0,0,0,0.1)",
            }}
          >
            <h2 style={{ fontSize: "18px", fontWeight: "600" }}>
              {rec.CMFCode || "(No CMFCode)"}
            </h2>

            <div style={{ marginTop: "8px", fontSize: "14px" }}>
              {Object.entries(rec).map(([key, value]) => (
                key !== "id" && (
                  <p key={key}>
                    <strong>{key}: </strong>
                    {String(value)}
                  </p>
                )
              ))}
            </div>
          </div>
        ))}
      </div>

      {!loading && records.length === 0 && (
        <p>No saved customer files yet.</p>
      )}
    </div>
  );
}
