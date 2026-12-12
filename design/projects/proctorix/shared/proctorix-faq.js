(() => {
  const list = document.querySelector('.faqs__list');
  if (!list) return;
  const questions = [
    ['What can institutions do with Proctorix?', 'Institutions can create question papers, conduct online exams, evaluate responses and announce results through Proctorix.'],
    ['Can we use Proctorix as a standalone platform?', 'Yes. Institutions can manage the examination journey in Proctorix, and students can log in to take their exams there.'],
    ['Can Proctorix integrate with our CRM?', 'Yes. Proctorix can be integrated with your CRM so students can take exams through your existing system.'],
    ['Can results be published in our CRM?', 'Yes. With CRM integration, exam results can be published back to your institution’s CRM.'],
    ['What kinds of exams can we conduct?', 'Proctorix supports different kinds of online assessments, including mock tests, practice exams and institutional examinations.'],
    ['How can we discuss our requirements?', 'Share your requirements through the enquiry form and our team can discuss the examination and integration setup with you.']
  ];
  list.replaceChildren(...questions.map(([question, answer], index) => {
    const details = document.createElement('details');
    details.className = 'faqs__item'; details.name = 'ctpl-faq'; details.open = index === 0;
    const summary = document.createElement('summary'); summary.textContent = question;
    const paragraph = document.createElement('p'); paragraph.textContent = answer;
    details.append(summary, paragraph); return details;
  }));
})();
