/*
 * Site settings used by the contact page and the "Book a call" button.
 * Both are optional: while a value is empty the site falls back gracefully.
 *
 *  web3formsKey  Public access key from https://web3forms.com (created with the
 *                email that should receive the messages). It is meant to be public.
 *                Empty = the form opens the visitor's email app instead.
 *  bookingUrl    Public booking page, e.g. https://cal.com/your-name/20min.
 *                Empty = the "Book a call" buttons stay hidden.
 */
window.SITE = {
  web3formsKey: "abb03fe2-873b-4c2c-9545-8146a8426a9e",
  bookingUrl: "https://cal.com/bruno-reis-axxevz"
};

/* Reveal every [data-book] link once a booking page is configured. */
document.addEventListener("DOMContentLoaded", function () {
  if (!window.SITE.bookingUrl) return;
  document.querySelectorAll("[data-book]").forEach(function (a) {
    a.href = window.SITE.bookingUrl;
    a.target = "_blank";
    a.rel = "noopener";
    a.hidden = false;
  });
});
