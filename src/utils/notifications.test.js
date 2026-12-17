import {
  getNotificationStatus,
  normalizeCategory,
  normalizeListResponse,
  normalizeNotification,
} from "./notifications";

test("unwraps a nested notification response", () => {
  const result = normalizeListResponse({
    success: true,
    data: {
      notifications: [{ id: "notice-1", title: "Update", content: "Account news" }],
      totalCount: 1,
    },
  });

  expect(result.total).toBe(1);
  expect(result.items).toHaveLength(1);
  expect(result.items[0].message).toBe("Account news");
});

test("normalizes admin aliases and delivery/read status", () => {
  const delivered = normalizeNotification({
    id: "notice-2",
    category: "ANNOUNCEMENTS",
    content: "Service update",
    status: "delivered",
    is_read: "false",
    sender: { name: "Waliyy Admin" },
  });
  const read = normalizeNotification({ id: "notice-3", status: "read" });

  expect(normalizeCategory("PROFILE_INTEREST")).toBe("like");
  expect(delivered.category).toBe("admin");
  expect(delivered.message).toBe("Service update");
  expect(delivered.actor.displayId).toBe("Waliyy Admin");
  expect(delivered.isRead).toBe(false);
  expect(getNotificationStatus(delivered)).toBe("Delivered");
  expect(getNotificationStatus(read)).toBe("Read");
});