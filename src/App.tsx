import { Route, Routes } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import NotFound from '@/pages/NotFound/NotFound';
import Preview from '@/pages/Preview/Preview';
import Review from '@/pages/Review/Review';
import Start from '@/pages/Start/Start';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Start />} />
        <Route path="/review" element={<Review />} />
        <Route path="/preview" element={<Preview />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
