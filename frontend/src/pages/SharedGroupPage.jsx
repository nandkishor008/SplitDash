import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Link } from "react-router-dom";
import { ArrowLeft, Link2Off } from "lucide-react";
import axiosClient from "../api/axiosClient";
import DashboardPage from "./DashboardPage";

const SharedGroupPage = () => {
  const { token } = useParams();
  const [group, setGroup] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    axiosClient
      .get(`/groups/share/${token}`)
      .then((res) => {
        if (active) setGroup(res.data);
      })
      .catch((requestError) => {
        console.error("Could not load shared group:", requestError);
        if (active) setError(requestError.response?.data?.message || "This group link is invalid or no longer available.");
      });
    return () => { active = false; };
  }, [token]);

  if (error) {
    return (
      <main className="shared-error">
        <span className="shared-error-icon"><Link2Off size={23} /></span>
        <span className="eyebrow">SHARED GROUP</span>
        <h1>This link has gone quiet.</h1>
        <p>{error}</p>
        <Link to="/" className="button-primary"><ArrowLeft size={15} /> Back to SplitDash</Link>
      </main>
    );
  }

  if (!group) return <div className="shared-loading">Opening your shared group…</div>;

  return <DashboardPage sharedGroup={group} isShared={true} />;
};

export default SharedGroupPage;
