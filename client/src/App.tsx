import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LanguageProvider } from "@/contexts/LanguageContext";
import Header from "@/components/Header";
import Home from "@/pages/Home";
import MatchDetail from "@/pages/MatchDetail";
import MatchResult from "@/pages/MatchResult";
import AddMatch from "@/pages/AddMatch";
import EditMatch from "@/pages/EditMatch";
import AcceptInvite from "@/pages/AcceptInvite";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import PredictionsLeaderboard from "@/pages/PredictionsLeaderboard";
import BlogList from "@/pages/BlogList";
import BlogDetail from "@/pages/BlogDetail";
import BlogEditor from "@/pages/BlogEditor";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/match/:id" component={MatchDetail} />
      <Route path="/match/:id/results" component={MatchResult} />
      <Route path="/match/:id/edit" component={EditMatch} />
      <Route path="/add-match" component={AddMatch} />
      <Route path="/invite/:token" component={AcceptInvite} />
      <Route path="/predictions" component={PredictionsLeaderboard} />
      <Route path="/blog" component={BlogList} />
      <Route path="/blog/new" component={BlogEditor} />
      <Route path="/blog/:slug/edit" component={BlogEditor} />
      <Route path="/blog/:slug" component={BlogDetail} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <TooltipProvider>
          <div className="min-h-screen bg-background">
            <Header />
            <Router />
          </div>
          <Toaster />
        </TooltipProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
}

export default App;
