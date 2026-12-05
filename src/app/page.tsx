import { Footer } from "@/components/footer";
import { Gallery } from "@/components/gallery";
import { getCategories, logos } from "@/lib/logos";

export default function Home() {
  return <Gallery logos={logos} categories={getCategories()} footer={<Footer />} />;
}
