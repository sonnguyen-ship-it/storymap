import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { CONNECTOR_CATEGORIES } from "../constants/connectorCategories";
import type {
  ConnectorCategory,
  ConnectorRecommendation,
} from "../types/sesame";

type ConnectorContextValue = {
  getCategory: (id: ConnectorCategory) => (typeof CONNECTOR_CATEGORIES)[number];
  answers: Record<string, Record<string, string[]>>;
  setAnswer: (
    category: ConnectorCategory,
    questionId: string,
    optionIds: string[],
  ) => void;
  submitCategory: (category: ConnectorCategory) => Promise<ConnectorRecommendation[]>;
  lastResults: ConnectorRecommendation[] | null;
  loading: boolean;
};

const ConnectorContext = createContext<ConnectorContextValue | null>(null);

function mockRecommendations(
  category: ConnectorCategory,
): ConnectorRecommendation[] {
  const pools: Record<ConnectorCategory, ConnectorRecommendation[]> = {
    dating: [
      {
        id: "d1",
        title: "Hương · 26",
        subtitle: "Thích cafe & phim indie",
        matchScore: 92,
        avatarBg: "#633806",
        initials: "H",
        tags: ["HCM", "Nghiêm túc"],
      },
      {
        id: "d2",
        title: "Khoa · 28",
        subtitle: "Outdoor cuối tuần",
        matchScore: 87,
        avatarBg: "#085041",
        initials: "K",
        tags: ["Q1", "Chill"],
      },
    ],
    part_time: [
      {
        id: "p1",
        title: "Barista · The Coffee House",
        subtitle: "Ca tối T2–T6 · 70k/h",
        matchScore: 89,
        avatarBg: "#3c3489",
        initials: "BC",
        tags: ["Q3", "Part-time"],
      },
    ],
    full_time: [
      {
        id: "f1",
        title: "Product Designer · Startup logistics",
        subtitle: "Hybrid · 18–25tr",
        matchScore: 91,
        avatarBg: "#712b13",
        initials: "PD",
        tags: ["Senior", "Tech"],
      },
      {
        id: "f2",
        title: "Ops Lead · 3PL",
        subtitle: "On-site HCM · package negotiable",
        matchScore: 84,
        avatarBg: "#185FA5",
        initials: "OL",
        tags: ["Logistics"],
      },
    ],
    b2b: [
      {
        id: "b1",
        title: "VN Cold Chain Co.",
        subtitle: "Vendor lạnh · verified",
        matchScore: 88,
        avatarBg: "#DDE8DD",
        initials: "CC",
        tags: ["Vendor", "HCM"],
      },
      {
        id: "b2",
        title: "An · Cofounder fintech",
        subtitle: "Tìm tech cofounder",
        matchScore: 86,
        avatarBg: "#E6F1FB",
        initials: "A",
        tags: ["Cofounder"],
      },
    ],
  };
  return pools[category];
}

export function ConnectorProvider({ children }: { children: ReactNode }) {
  const [answers, setAnswers] = useState<
    Record<string, Record<string, string[]>>
  >({});
  const [lastResults, setLastResults] = useState<ConnectorRecommendation[] | null>(
    null,
  );
  const [loading, setLoading] = useState(false);

  const getCategory = useCallback((id: ConnectorCategory) => {
    const cat = CONNECTOR_CATEGORIES.find((c) => c.id === id);
    if (!cat) throw new Error(`Unknown connector category: ${id}`);
    return cat;
  }, []);

  const setAnswer = useCallback(
    (category: ConnectorCategory, questionId: string, optionIds: string[]) => {
      setAnswers((prev) => ({
        ...prev,
        [category]: { ...prev[category], [questionId]: optionIds },
      }));
    },
    [],
  );

  const submitCategory = useCallback(async (category: ConnectorCategory) => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 900));
    const results = mockRecommendations(category);
    setLastResults(results);
    setLoading(false);
    return results;
  }, []);

  const value = useMemo(
    () => ({
      getCategory,
      answers,
      setAnswer,
      submitCategory,
      lastResults,
      loading,
    }),
    [getCategory, answers, setAnswer, submitCategory, lastResults, loading],
  );

  return (
    <ConnectorContext.Provider value={value}>{children}</ConnectorContext.Provider>
  );
}

export function useConnector() {
  const ctx = useContext(ConnectorContext);
  if (!ctx) throw new Error("useConnector must be used within ConnectorProvider");
  return ctx;
}
