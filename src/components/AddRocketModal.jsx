import { useState } from "react";

function AddRocketModal({ onClose, onSubmit }) {
  const [formData, setFormData] = useState({
    full_name: "",
    description: "",
    image_url: "",
    launch_cost: "",
    country: "",
    maiden_flight: "",
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const newErrors = {};

    if (!formData.full_name.trim()) {
      newErrors.full_name = "Rocket name is required";
    }

    if (!formData.description.trim()) {
      newErrors.description = "Description is required";
    }

    if (
      formData.launch_cost !== "" &&
      (!Number.isFinite(Number(formData.launch_cost)) ||
        Number(formData.launch_cost) < 0)
    ) {
      newErrors.launch_cost = "Enter a valid non-negative cost";
    }

    if (formData.image_url.trim()) {
        try {
            const imageUrl = new URL(formData.image_url.trim());

            if (!["http:", "https:"].includes(imageUrl.protocol)) {
            newErrors.image_url = "Image URL must use HTTP or HTTPS";
            }
        } catch {
            newErrors.image_url = "Please enter a valid image URL";
        }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const newRocket = {
      id: `local-${crypto.randomUUID()}`,
      full_name: formData.full_name.trim(),
      description: formData.description.trim(),
      image_url: formData.image_url.trim() || null,
      launch_cost:
        formData.launch_cost === ""
          ? null
          : Number(formData.launch_cost),
      manufacturer: {
        country_code: formData.country.trim() || null,
      },
      maiden_flight: formData.maiden_flight || null,
      isLocal: true,
    };

    onSubmit(newRocket);
    onClose();
  };

  return (
    <div
      className="modal-overlay"
      onClick={onClose}
    >
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2>Add New Rocket</h2>

          <button
            type="button"
            className="close-button"
            onClick={onClose}
          >
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Rocket Name *</label>
            <input
              type="text"
              name="full_name"
              value={formData.full_name}
              onChange={handleChange}
              placeholder="Enter rocket name"
            />
            {errors.full_name && (
              <small className="field-error">
                {errors.full_name}
              </small>
            )}
          </div>

          <div className="form-group">
            <label>Description *</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Enter rocket description"
              rows="4"
              required
            />
            {errors.description && (
              <small className="field-error">
                {errors.description}
              </small>
            )}
          </div>

          <div className="form-group">
            <label>Image URL</label>
            <input
              type="url"
              name="image_url"
              value={formData.image_url}
              onChange={handleChange}
              placeholder="https://example.com/rocket.jpg"
            />
            {errors.image_url && (
            <small className="field-error">
                {errors.image_url}
            </small>
            )}
          </div>

          <div className="form-group">
            <label>Cost per Launch (USD)</label>
            <input
              type="number"
              name="launch_cost"
              min="0"
              step="any"
              value={formData.launch_cost}
              onChange={handleChange}
              placeholder="Enter launch cost"
            />
            {errors.launch_cost && (
              <small className="field-error">
                {errors.launch_cost}
              </small>
            )}
          </div>

          <div className="form-group">
            <label>Country Code</label>
            <input
              type="text"
              name="country"
              value={formData.country}
              onChange={handleChange}
              placeholder="e.g. US"
            />
          </div>

          <div className="form-group">
            <label>First Flight</label>
            <input
              type="date"
              name="maiden_flight"
              value={formData.maiden_flight}
              onChange={handleChange}
            />
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="cancel-button"
              onClick={onClose}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="submit-button"
            >
              Add Rocket
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddRocketModal;
