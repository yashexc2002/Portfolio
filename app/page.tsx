import WebSlingerHome from "@/components/WebSlingerHome";
import { getProducts, getProjects } from "@/data/work";

export default function HomePage() {
  const products = getProducts();
  const projects = getProjects();

  return <WebSlingerHome products={products} projects={projects} />;
}
