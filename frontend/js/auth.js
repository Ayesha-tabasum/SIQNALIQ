import { api } from "./api.js";

const form = document.querySelector("form");
const message = document.querySelector("#message");

form.onsubmit = async (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  if (data.confirm !== undefined && data.confirm !== data.password) {
    message.textContent = "Passwords do not match.";
    return;
  }
  delete data.confirm;
  const button = form.querySelector("button");
  button.disabled = true;
  try {
    await api(form.dataset.endpoint, data);
    location.href = "/";
  } catch (error) {
    message.textContent = error.message;
  } finally {
    button.disabled = false;
  }
};
