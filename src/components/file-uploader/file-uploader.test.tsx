import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { FileUploader } from "./index";

afterEach(() => vi.restoreAllMocks());

it("combines picked and dropped files and uploads only the remaining accepted files", async () => {
  const user = userEvent.setup();
  const onUpload = vi.fn();
  const { container } = render(<FileUploader accept="image/*,.pdf" multiple onUpload={onUpload} />);
  const image = new File(["image"], "photo.png", { type: "image/png" });
  const pdf = new File(["document"], "notes.pdf");
  const rejected = new File(["text"], "notes.txt", { type: "text/plain" });

  const picker = container.querySelector("input")!;
  await user.upload(picker, image);
  fireEvent.drop(picker.parentElement!, {
    dataTransfer: { files: [pdf, rejected], types: ["Files"] },
  });
  expect(screen.getByRole("status")).toHaveTextContent("1 file was skipped");
  await user.click(screen.getByRole("button", { name: "Remove photo.png" }));
  await user.click(screen.getByRole("button", { name: "Upload" }));
  expect(onUpload).toHaveBeenCalledExactlyOnceWith([pdf]);
});

it("keeps one avatar and rejects images above the configured size", async () => {
  vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:avatar-preview");
  const revoke = vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});

  const user = userEvent.setup();
  const onUpload = vi.fn();
  const { container } = render(<FileUploader variant="avatar" multiple maxSize={4} onUpload={onUpload} />);
  const picker = container.querySelector("input")!;
  expect(picker).not.toHaveAttribute("multiple");
  expect(picker).toHaveAttribute("accept", "image/*");

  await user.upload(picker, new File(["12345"], "large.png", { type: "image/png" }));
  expect(screen.getByRole("status")).toHaveTextContent("exceeds the size limit");
  expect(onUpload).not.toHaveBeenCalled();

  const first = new File(["one"], "first.png", { type: "image/png" });
  const second = new File(["two"], "second.png", { type: "image/png" });
  await user.upload(picker, first);
  await user.upload(picker, second);
  expect(screen.queryByRole("button", { name: "Remove first.png" })).not.toBeInTheDocument();
  expect(revoke).toHaveBeenCalledWith("blob:avatar-preview");
  expect(onUpload).toHaveBeenNthCalledWith(1, [first]);
  expect(onUpload).toHaveBeenNthCalledWith(2, [second]);
  expect(screen.queryByRole("button", { name: "Upload" })).not.toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Remove second.png" }));
  expect(screen.getByRole("button", { name: "Choose avatar" })).toHaveFocus();
});
