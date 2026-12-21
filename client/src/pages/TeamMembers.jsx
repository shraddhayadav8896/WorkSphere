
import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";

import {
  fetchMembers,
  addMemberAPI,
  updateMemberAPI,
  removeMemberAPI,
} from "../features/team/teamSlice";

import {
  Users,
  UserPlus,
  Search,
  Mail,
  ShieldCheck,
  BriefcaseBusiness,
  CircleCheck,
  X,
  Trash2,
  Pencil,
  UserRound,
} from "lucide-react";

const emptyForm = {
  email: "",
  role: "member",
};

function TeamMembers() {
  const dispatch = useDispatch();

  const members = useSelector((state) => state.team);

  const workspaceId = localStorage.getItem("activeWorkspaceId");

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (workspaceId) {
      dispatch(fetchMembers(workspaceId));
    }
  }, [dispatch, workspaceId]);

  const activeCount = members.length;

  const adminCount = members.filter(
    (member) => member.role === "Admin"
  ).length;

  const managerCount = members.filter(
    (member) => member.role === "Manager"
  ).length;

  const filteredMembers = members.filter((member) => {
    const text = search.toLowerCase();

    const matchesSearch =
      member.name.toLowerCase().includes(text) ||
      member.email.toLowerCase().includes(text);

    const matchesRole =
      roleFilter === "All" || member.role === roleFilter;

    const matchesStatus =
      statusFilter === "All" || member.status === statusFilter;

    return matchesSearch && matchesRole && matchesStatus;
  });

  function handleInputChange(e) {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  function openAddModal() {
    setEditingMember(null);
    setFormData(emptyForm);
    setError("");
    setShowModal(true);
  }

  function openEditModal(member) {
    setEditingMember(member);

    setFormData({
      email: member.email,
      role: member.backendRole || "member",
    });

    setError("");
    setShowModal(true);
  }

  function closeModal() {
    setShowModal(false);
    setEditingMember(null);
    setFormData(emptyForm);
    setError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!workspaceId) {
      setError("Please select a workspace first.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      if (editingMember) {
        await dispatch(
          updateMemberAPI({
            workspaceId,
            userId: editingMember.userId,
            role: formData.role,
          })
        ).unwrap();
      } else {
        await dispatch(
          addMemberAPI({
            workspaceId,
            email: formData.email.trim().toLowerCase(),
          })
        ).unwrap();
      }

      await dispatch(fetchMembers(workspaceId)).unwrap();
      closeModal();
    } catch (err) {
      setError(err || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDeleteMember(member) {
    if (!workspaceId) {
      alert("Please select a workspace first.");
      return;
    }

    if (member.backendRole === "owner") {
      alert("Workspace owner cannot be removed.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to remove ${member.name} from this workspace?`
    );

    if (!confirmed) return;

    try {
      await dispatch(
        removeMemberAPI({
          workspaceId,
          userId: member.userId,
        })
      ).unwrap();
    } catch (err) {
      alert(err || "Unable to remove member.");
    }
  }

  return (
    <div className="team-page">

      {/* HEADER */}
      <div className="team-heading">
        <div>
          <span className="team-eyebrow">WORKSPACE MANAGEMENT</span>
          <h1>Team Members</h1>
          <p>Manage your people, roles and team access.</p>
        </div>

        <button
          className="team-add-btn"
          onClick={openAddModal}
        >
          <UserPlus size={18} />
          Add Member
        </button>
      </div>

      {/* STATS */}
      <div className="team-stats">

        <div className="team-stat-card">
          <div className="team-stat-icon purple">
            <Users size={21} />
          </div>
          <div>
            <span>Total Members</span>
            <h2>{members.length}</h2>
          </div>
        </div>

        <div className="team-stat-card">
          <div className="team-stat-icon green">
            <CircleCheck size={21} />
          </div>
          <div>
            <span>Active Members</span>
            <h2>{activeCount}</h2>
          </div>
        </div>

        <div className="team-stat-card">
          <div className="team-stat-icon blue">
            <ShieldCheck size={21} />
          </div>
          <div>
            <span>Managers</span>
            <h2>{managerCount}</h2>
          </div>
        </div>

        <div className="team-stat-card">
          <div className="team-stat-icon orange">
            <BriefcaseBusiness size={21} />
          </div>
          <div>
            <span>Administrators</span>
            <h2>{adminCount}</h2>
          </div>
        </div>

      </div>

      {/* TEAM CONTENT */}
      <div className="team-content">

        <div className="team-toolbar">

          <div className="team-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search members or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="team-filters">

            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <option value="All">All Roles</option>
              <option value="Owner">Owner</option>
              <option value="Admin">Admin</option>
              <option value="Manager">Manager</option>
              <option value="Member">Member</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
            </select>

          </div>
        </div>

        {/* MEMBERS TABLE */}
        <div className="team-table-wrapper">

          <table className="team-table">

            <thead>
              <tr>
                <th>MEMBER</th>
                <th>ROLE</th>
                <th>DEPARTMENT</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>

              {filteredMembers.map((member) => (
                <tr key={member.id}>

                  <td>
                    <div className="team-member-info">

                      <div
                        className="team-avatar"
                        style={{ background: member.color }}
                      >
                        {member.initials}
                      </div>

                      <div>
                        <strong>{member.name}</strong>
                        <span>
                          <Mail size={13} />
                          {member.email}
                        </span>
                      </div>

                    </div>
                  </td>

                  <td>
                    <span className={`team-role ${member.role.toLowerCase()}`}>
                      {member.role}
                    </span>
                  </td>

                  <td>
                    <span className="team-department">
                      —
                    </span>
                  </td>

                  <td>
                    <button
                      className="team-status active"
                      disabled
                      title="Workspace membership is active"
                    >
                      <span></span>
                      Active
                    </button>
                  </td>

                  <td>
                    <div className="team-actions">

                      {member.backendRole !== "owner" && (
                        <>
                          <button
                            onClick={() => openEditModal(member)}
                            title="Change member role"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            onClick={() => handleDeleteMember(member)}
                            title="Remove member"
                          >
                            <Trash2 size={16} />
                          </button>
                        </>
                      )}

                    </div>
                  </td>

                </tr>
              ))}

              {filteredMembers.length === 0 && (
                <tr>
                  <td colSpan="5" className="team-empty">
                    <UserRound size={28} />
                    <strong>No members found</strong>
                    <span>Try changing your search or filters.</span>
                  </td>
                </tr>
              )}

            </tbody>
          </table>

        </div>

        <div className="team-table-footer">
          Showing {filteredMembers.length} of {members.length} members
        </div>

      </div>

      {/* ADD / EDIT MODAL */}
      {showModal && (
        <div
          className="team-modal-overlay"
          onClick={closeModal}
        >

          <div
            className="team-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="team-modal-header">
              <div>
                <h2>
                  {editingMember ? "Edit Member Role" : "Add Team Member"}
                </h2>
                <p>
                  {editingMember
                    ? "Update this member's workspace role."
                    : "Add an existing WorkSphere user to your workspace."}
                </p>
              </div>

              <button onClick={closeModal}>
                <X size={20} />
              </button>
            </div>

            <form
              className="team-form"
              onSubmit={handleSubmit}
            >

              {!editingMember && (
                <div className="team-form-field">
                  <label>Email Address</label>
                  <input
                    type="email"
                    name="email"
                    placeholder="Enter registered WorkSphere email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              )}

              {editingMember && (
                <div className="team-form-field">
                  <label>Member</label>
                  <input
                    type="text"
                    value={`${editingMember.name} (${editingMember.email})`}
                    disabled
                  />
                </div>
              )}

              <div className="team-form-field">
                <label>Workspace Role</label>
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleInputChange}
                  disabled={!editingMember && true}
                >
                  <option value="member">Member</option>
                  <option value="manager">Manager</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              {!editingMember && (
                <p className="team-department">
                  New members are added with the Member role. You can change
                  their role after adding them.
                </p>
              )}

              {error && (
                <p style={{ color: "#dc2626", fontSize: "13px" }}>
                  {error}
                </p>
              )}

              <div className="team-form-actions">

                <button
                  type="button"
                  className="team-cancel-btn"
                  onClick={closeModal}
                  disabled={loading}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="team-submit-btn"
                  disabled={loading}
                >
                  {loading
                    ? "Please wait..."
                    : editingMember
                      ? "Save Changes"
                      : "Add Member"}
                </button>

              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}

export default TeamMembers;
