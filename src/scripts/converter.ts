import { Animation } from "imagescript";
import encoder from "./encoder";

export default {
  gif: encoder(Animation.gifEncoder, "gif"),
  webp: encoder(Animation.webpEncoder, "webp"),
  apng: encoder(Animation.apngEncoder, "apng"),
};
