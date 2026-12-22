import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Center, Loader } from "@mantine/core";
import LoginPage from "./pages/LoginPage";
import { api } from "./lib/api";
import DocumentsPage from "./pages/DocumentPage";

export default function App() {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["auth", "me"],
    queryFn: async () => {
      const response = await api.get("/auth/me");
      return response.data.user;
    },
    retry: false,
    staleTime: 60_000,
  });

  if (isLoading) {
    return (
      <Center h="100vh">
        <Loader />
      </Center>
    );
  }

  if (!data) {
    return (
      <LoginPage
        onLogin={(user) => {
          queryClient.setQueryData(["auth", "me"], user);
        }}
      />
    );
  }

  return (
    <DocumentsPage
      user={data}
      onLogout={async () => {
        await api.post("/auth/logout");
        await queryClient.cancelQueries();
        queryClient.removeQueries({
          predicate: (query) => query.queryKey[0] !== "auth",
        });
        queryClient.setQueryData(["auth", "me"], null);
      }}
    />
  );
}
