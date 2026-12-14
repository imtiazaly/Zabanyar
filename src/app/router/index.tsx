import { createBrowserRouter } from "react-router-dom";
import ReaderPage from "../../features/reader/components/ReaderPage";
import VocabularyPage from "../../features/vocabulary/components/VocabularyPage";

const router = createBrowserRouter([
  {
    path: "/",
    element: <ReaderPage />,
  },
  {
    path: "/vocabulary",
    element: <VocabularyPage />,
  },
]);

export default router;
