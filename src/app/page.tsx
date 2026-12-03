import { Footer } from "@/components/footer";
import { Gallery } from "@/components/gallery";
import { getCategories, logos, sourceInfo } from "@/lib/logos";

export default function Home() {
  return <Gallery logos={logos} categories={getCategories()} footer={<Footer commit={sourceInfo.commit} />} />;
}
