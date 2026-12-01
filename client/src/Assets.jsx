import React, { useEffect, useState } from "react";
import { createAsset, getAssets } from "./dashboardApi";

const emptyAsset = { organizationName: "", websiteName: "", url: "", description: "" };

function Assets() {
  const [assets, setAssets] = useState([]);
  const [form, setForm] = useState(emptyAsset);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const loadAssets = async () => {
    try {
      const response = await getAssets();
      setAssets(response.data.assets || []);
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to load assets.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadAssets(); }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      const response = await createAsset(form);
      setAssets((current) => [response.data.asset, ...current]);
      setForm(emptyAsset);
      setMessage("Asset added and ready to scan.");
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to add asset.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="assets-page">
      <div className="page-header">
        <div><h1>Assets</h1><p>Register the web applications you want ThreatChain to assess.</p></div>
        <span className="asset-count">{assets.length} registered</span>
      </div>
      <div className="assets-layout">
        <form className="asset-form" onSubmit={handleSubmit}>
          <h2>Add an asset</h2>
          <label>Organization<input name="organizationName" value={form.organizationName} onChange={(event) => setForm({ ...form, organizationName: event.target.value })} required /></label>
          <label>Website name<input name="websiteName" value={form.websiteName} onChange={(event) => setForm({ ...form, websiteName: event.target.value })} required /></label>
          <label>Target URL<input name="url" type="url" placeholder="https://example.com" value={form.url} onChange={(event) => setForm({ ...form, url: event.target.value })} required /></label>
          <label>Description <span>(optional)</span><textarea name="description" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} rows="3" /></label>
          <button className="primary-button" type="submit" disabled={saving}>{saving ? "Adding..." : "Add asset"}</button>
          {message && <p className="form-message" role="status">{message}</p>}
        </form>
        <div className="assets-list" aria-live="polite">
          {loading ? <div className="empty-state">Loading assets...</div> : assets.length === 0 ? (
            <div className="empty-state"><h3>No assets registered</h3><p>Add a target to enable security scanning.</p></div>
          ) : assets.map((asset) => (
            <article className="asset-card" key={asset._id}>
              <div className="asset-card-icon">◈</div><div><h3>{asset.websiteName}</h3><p>{asset.organizationName}</p><a href={asset.url} target="_blank" rel="noreferrer">{asset.url}</a></div>
              <span className={`asset-status ${asset.status || "active"}`}>{asset.status || "active"}</span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Assets;
