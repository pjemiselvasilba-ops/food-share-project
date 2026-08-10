import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../api/axios";

const AddFood = () => {
  const [form, setForm] = useState({ foodName: "", quantity: "", expiryTime: "", location: "" });
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleImage = (e) => {
    const file = e.target.files[0];
    setImage(file);
    if (file) setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); setSuccess("");
    setLoading(true);
    try {
      const data = new FormData();
      Object.entries(form).forEach(([k, v]) => data.append(k, v));
      if (image) data.append("image", image);
      await API.post("/food/add", data, { headers: { "Content-Type": "multipart/form-data" } });
      setSuccess("Food added successfully! NGOs can now request it.");
      setTimeout(() => navigate("/donor/my-donations"), 1500);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add food");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: "640px", margin: "40px auto", padding: "0 20px" }}>
      <div style={{ marginBottom: "28px" }}>
        <h2 style={{ fontSize: "32px", color: "var(--text)" }}>Add Food Donation</h2>
        <p style={{ color: "var(--muted)", marginTop: "6px" }}>Share your surplus food with NGOs in your area</p>
      </div>

      <div className="card">
        {error && <div className="error-msg">{error}</div>}
        {success && <div className="success-msg">{success}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Food Name</label>
            <input type="text" name="foodName" placeholder="e.g. Rice, Vegetables, Bread"
              value={form.foodName} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Quantity</label>
            <input type="text" name="quantity" placeholder="e.g. 5 kg, 20 boxes, 100 packets"
              value={form.quantity} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Expiry Date & Time</label>
            <input type="datetime-local" name="expiryTime"
              value={form.expiryTime} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Pickup Location</label>
            <input type="text" name="location" placeholder="Enter full address"
              value={form.location} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Food Photo (optional)</label>
            <input type="file" accept="image/*" onChange={handleImage}
              style={{ padding: "10px", border: "2px dashed var(--border)", cursor: "pointer" }} />
            {preview && (
              <img src={preview} alt="preview" style={{
                width: "100%", height: "200px", objectFit: "cover",
                borderRadius: "10px", marginTop: "12px",
              }} />
            )}
          </div>

          <div style={{ display: "flex", gap: "12px", marginTop: "8px" }}>
            <button type="button" className="btn-outline"
              onClick={() => navigate("/donor/my-donations")}
              style={{ flex: 1, padding: "14px" }}>
              Cancel
            </button>
            <button type="submit" className="btn-green"
              disabled={loading} style={{ flex: 2, padding: "14px", fontSize: "16px" }}>
              {loading ? "Adding..." : "Add Food Donation"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddFood;
