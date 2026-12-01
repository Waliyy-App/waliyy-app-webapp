import React, { useCallback } from "react";
import ProfileDirectoryView from "../components/ProfileDirectoryView.js";
import { useAuthContext } from "../context/AuthContext.js";
import { getAllUsers } from "../services";

const Explore = () => {
  const { token } = useAuthContext();

  const fetchUsers = useCallback(
    async (page, limit, search = "") => {
      const res = await getAllUsers(token, page, limit, search);
      const items = res?.data?.children || [];
      const total = res?.data?.totalCount ?? items.length;
      return { items, total };
    },
    [token]
  );

  return (
    <ProfileDirectoryView
      title="Explore Profiles"
      subtitle="Browse all eligible profiles across Waliyy"
      pageStorageKey="explorePage"
      orderStorageKey="explore_profiles_order"
      nounPlural="users"
      emptySearchMessage="No users found matching your search"
      emptyListMessage="No profiles available right now."
      getCardHref={(item) => `/explore/${item.id}`}
      fetchPage={fetchUsers}
    />
  );
};

export default Explore;
