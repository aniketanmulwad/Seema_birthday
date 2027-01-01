import App from './App';
import { ContentProvider } from './context/ContentContext';
import type { BirthdayContent } from './data/birthdayContent';

interface AuthenticatedAppProps {
  initialContent: BirthdayContent;
  onLock: () => void;
}

export default function AuthenticatedApp({
  initialContent,
  onLock,
}: AuthenticatedAppProps) {
  return (
    <ContentProvider defaultContent={initialContent}>
      <App onLock={onLock} />
    </ContentProvider>
  );
}
