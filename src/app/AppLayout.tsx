import { AppTitlebar } from "./AppTitlebar";
import { AppMain } from "./AppMain";

export const AppLayout = () => {
  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <AppTitlebar />
      <AppMain />
    </div>
  );
}
