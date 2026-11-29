import { fireEvent, render, screen } from "@testing-library/react";
import App from "./App";

const originalFetch = global.fetch;

afterEach(() => {
  global.fetch = originalFetch;
  window.history.replaceState({}, "", "/");
});

test("loads a user and their photos from the API", async () => {
  const user = { _id: "1", first_name: "Ian", last_name: "Malcolm" };
  const models = {
    "/user/list": [user],
    "/user/1": { ...user, occupation: "Mathematician" },
    "/photosOfUser/1": [{
      _id: "2",
      file_name: "malcolm1.jpg",
      date_time: "2009-09-13T20:05:03.000Z",
      comments: [],
    }],
  };
  global.fetch = jest.fn(async (url) => ({
    ok: true,
    json: async () => models[new URL(url).pathname],
  }));

  render(<App />);
  fireEvent.click(await screen.findByRole("link", { name: "Ian Malcolm" }));
  expect(await screen.findByText("Occupation: Mathematician")).toBeInTheDocument();

  fireEvent.click(screen.getByRole("link", { name: "View photos" }));
  expect(await screen.findByRole("img", { name: "malcolm1.jpg" })).toBeInTheDocument();
});
