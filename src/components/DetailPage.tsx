import { useParams } from "react-router";
import { NavigationBar } from "@/components/NavigationBar";
import { ContentArea } from "@/components/ContentArea";

export const DetailPage = () => {
  const { id, form } = useParams<{ id: string; form?: string }>();
  return (
    <div className="flex flex-col h-screen items-center">
      <NavigationBar />
      <ContentArea key={`${id}-${form ?? ""}`} />
    </div>
  );
};
