import { model } from '@/lib/data';
import Landing from '@/components/landing/Landing';

export default function Home() {
    return <Landing genres={model.genres} />;
}
