import type { ConnectorCategory, ConnectorQuestion } from "../types/sesame";

export type ConnectorCategoryMeta = {
  id: ConnectorCategory;
  title: string;
  subtitle: string;
  icon: string;
  color: string;
  questions: ConnectorQuestion[];
};

export const CONNECTOR_CATEGORIES: ConnectorCategoryMeta[] = [
  {
    id: "dating",
    title: "Hẹn hò",
    subtitle: "Tìm người phù hợp",
    icon: "heart",
    color: "#FF2D55",
    questions: [
      {
        id: "dating_goal",
        prompt: "Bạn đang tìm?",
        options: [
          { id: "serious", label: "Nghiêm túc lâu dài" },
          { id: "casual", label: "Gặp gỡ nhẹ nhàng" },
          { id: "friends", label: "Bạn bè trước" },
        ],
      },
      {
        id: "dating_age",
        prompt: "Độ tuổi mong muốn?",
        multiSelect: true,
        options: [
          { id: "18-24", label: "18–24" },
          { id: "25-30", label: "25–30" },
          { id: "31-40", label: "31–40" },
          { id: "40+", label: "40+" },
        ],
      },
      {
        id: "dating_vibe",
        prompt: "Vibe của bạn?",
        options: [
          { id: "outdoor", label: "Outdoor / cafe" },
          { id: "homebody", label: "Ở nhà chill" },
          { id: "party", label: "Đi chơi đêm" },
        ],
      },
    ],
  },
  {
    id: "part_time",
    title: "Việc part-time",
    subtitle: "Ca linh hoạt, thêm thu nhập",
    icon: "time",
    color: "#FF9500",
    questions: [
      {
        id: "pt_hours",
        prompt: "Bạn rảnh khi nào?",
        multiSelect: true,
        options: [
          { id: "weekday_am", label: "Sáng trong tuần" },
          { id: "weekday_pm", label: "Chiều/tối trong tuần" },
          { id: "weekend", label: "Cuối tuần" },
        ],
      },
      {
        id: "pt_field",
        prompt: "Lĩnh vực quan tâm?",
        multiSelect: true,
        options: [
          { id: "fnb", label: "F&B / phục vụ" },
          { id: "retail", label: "Bán lẻ" },
          { id: "edu", label: "Gia sư / dạy" },
          { id: "gig", label: "Gig / delivery" },
        ],
      },
    ],
  },
  {
    id: "full_time",
    title: "Việc full-time",
    subtitle: "Career & ổn định",
    icon: "briefcase",
    color: "#007AFF",
    questions: [
      {
        id: "ft_level",
        prompt: "Cấp bậc?",
        options: [
          { id: "intern", label: "Intern / fresher" },
          { id: "mid", label: "2–5 năm KN" },
          { id: "senior", label: "Senior+" },
        ],
      },
      {
        id: "ft_mode",
        prompt: "Hình thức làm việc?",
        options: [
          { id: "onsite", label: "On-site HCM" },
          { id: "hybrid", label: "Hybrid" },
          { id: "remote", label: "Remote" },
        ],
      },
      {
        id: "ft_industry",
        prompt: "Ngành?",
        multiSelect: true,
        options: [
          { id: "tech", label: "Tech / startup" },
          { id: "logistics", label: "Logistics" },
          { id: "mfg", label: "Sản xuất" },
          { id: "mkt", label: "Marketing" },
        ],
      },
    ],
  },
  {
    id: "b2b",
    title: "Kết nối B2B",
    subtitle: "Đối tác, vendor, cofounder",
    icon: "business",
    color: "#5856D6",
    questions: [
      {
        id: "b2b_role",
        prompt: "Bạn đang tìm?",
        options: [
          { id: "vendor", label: "Nhà cung cấp" },
          { id: "partner", label: "Đối tác kinh doanh" },
          { id: "cofounder", label: "Cofounder" },
          { id: "client", label: "Khách hàng B2B" },
        ],
      },
      {
        id: "b2b_region",
        prompt: "Khu vực?",
        multiSelect: true,
        options: [
          { id: "hcm", label: "TP.HCM" },
          { id: "hn", label: "Hà Nội" },
          { id: "dn", label: "Đà Nẵng" },
          { id: "vn", label: "Toàn VN" },
        ],
      },
    ],
  },
];
