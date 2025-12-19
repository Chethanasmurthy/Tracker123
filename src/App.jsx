import axios from "axios";
import React, { useState, useEffect } from "react";
import "./App.css";



function EquipmentTracker() {
  const [equipmentList, setEquipmentList] = useState([]);
  const [editIndex, setEditIndex] = useState(-1);

  const [filterType, setFilterType] = useState("All");
  const [sortField, setSortField] = useState("name");
  const [sortOrder, setSortOrder] = useState("asc");

  const [formData, setFormData] = useState({
    name: "",
    type: "Machine",
    status: "Active",
    lastCleaned: ""
  });

  // ✅ LOAD DATA FROM BACKEND (ON REFRESH)
  useEffect(() => {
    axios
      .get("http://localhost:5000/api/equipment")
      .then((res) => setEquipmentList(res.data))
      .catch((err) => console.error(err));
  }, []);

  // Handle input change
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // ✅ ADD / UPDATE (BACKEND)
  const handleSubmit = (e) => {
    e.preventDefault();

    if (editIndex === -1) {
      axios
        .post("http://localhost:5000/api/equipment", formData)
        .then((res) => setEquipmentList([...equipmentList, res.data]));
    } else {
      const id = equipmentList[editIndex].id;

      axios
        .put(`http://localhost:5000/api/equipment/${id}`, formData)
        .then((res) => {
          const updated = [...equipmentList];
          updated[editIndex] = res.data;
          setEquipmentList(updated);
          setEditIndex(-1);
        });
    }

    setFormData({
      name: "",
      type: "Machine",
      status: "Active",
      lastCleaned: ""
    });
  };

  // ✅ EDIT
  const editEquipment = (index) => {
    setFormData(equipmentList[index]);
    setEditIndex(index);
  };

  // ✅ DELETE (BACKEND)
  const deleteEquipment = (index) => {
    const id = equipmentList[index].id;

    if (window.confirm("Are you sure?")) {
      axios
        .delete(`http://localhost:5000/api/equipment/${id}`)
        .then(() =>
          setEquipmentList(equipmentList.filter((_, i) => i !== index))
        );
    }
  };

  // ✅ FILTER + SORT
  const filteredAndSortedList = [...equipmentList]
    .filter((eq) =>
      filterType === "All" ? true : eq.type === filterType
    )
    .sort((a, b) => {
      let valueA = a[sortField];
      let valueB = b[sortField];

      if (sortField === "lastCleaned") {
        valueA = new Date(valueA);
        valueB = new Date(valueB);
      }

      if (valueA < valueB) return sortOrder === "asc" ? -1 : 1;
      if (valueA > valueB) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });

  return (
    <div className="container">
      <h2>Equipment Tracker</h2>

      <form onSubmit={handleSubmit}>
        <input
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="Name"
          required
        />

        <select name="type" value={formData.type} onChange={handleChange}>
          <option>Machine</option>
          <option>Vessel</option>
          <option>Tank</option>
          <option>Mixer</option>
        </select>

        <select name="status" value={formData.status} onChange={handleChange}>
          <option>Active</option>
          <option>Inactive</option>
          <option>Under Maintenance</option>
        </select>

        <input
          type="date"
          name="lastCleaned"
          value={formData.lastCleaned}
          onChange={handleChange}
          required
        />

        <button type="submit">
          {editIndex === -1 ? "Add Equipment" : "Update Equipment"}
        </button>
      </form>

      {/* CONTROLS */}
      <div className="controls">
        <select value={sortField} onChange={(e) => setSortField(e.target.value)}>
          <option value="name">Name</option>
          <option value="type">Type</option>
          <option value="status">Status</option>
          <option value="lastCleaned">Last Cleaned Date</option>
        </select>

        <select value={filterType} onChange={(e) => setFilterType(e.target.value)}>
          <option value="All">All Types</option>
          <option value="Machine">Machine</option>
          <option value="Vessel">Vessel</option>
          <option value="Tank">Tank</option>
          <option value="Mixer">Mixer</option>
        </select>

        <select value={sortOrder} onChange={(e) => setSortOrder(e.target.value)}>
          <option value="asc">Ascending</option>
          <option value="desc">Descending</option>
        </select>
      </div>

      {/* TABLE */}
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Type</th>
            <th>Status</th>
            <th>Last Cleaned</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {filteredAndSortedList.map((eq, index) => (
            <tr key={eq.id}>
              <td>{eq.name}</td>
              <td>{eq.type}</td>
              <td>{eq.status}</td>
              <td>{eq.lastCleaned}</td>
              <td>
                <button className="edit" onClick={() => editEquipment(index)}>
                  Edit
                </button>
                <button className="delete" onClick={() => deleteEquipment(index)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default EquipmentTracker;