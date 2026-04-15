import { Navbar } from "@/components/landing/Navbar";
import { RoleCards } from "@/components/landing/RoleCards";
import { Footer } from "@/components/landing/Footer";
const SelectRole = () => {
  return <div className="min-h-screen bg-background"><Navbar /><main className="pt-24 pb-16"><div className="container px-4 mb-16"><div className="text-center max-w-2xl mx-auto"><h1 className="font-display text-4xl md:text-5xl font-bold mb-4">
              Welcome to <span className="text-gradient-ai">CloudPyIT</span></h1><p className="text-lg text-muted-foreground">
              Select how you want to use the platform to get a personalized experience.
            </p></div></div><RoleCards /></main><Footer /></div>;
};
export default SelectRole;
