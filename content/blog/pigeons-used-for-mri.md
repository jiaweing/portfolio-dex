---
title: "Pigeons used for MRI"
date: "2026-04-20T22:03:00.000+08:00"
lastEdited: "2026-04-29T12:31:00.000Z"
tags: ["Tech"]
tagColors: {"Tech":"orange"}
postTags: ["Learning","Memory"]
---

Somewhere between a party trick and a real scientific result, researchers found that pigeons can be trained to detect cancer in medical images. No exotic brain-computer interface. Just food pellets and a touchscreen. The results were good enough that a flock of pigeons matched the diagnostic accuracy of trained pathologists.
It's a real line of research. It says a lot about how visual perception works, why medical imaging is harder than it looks, and what a common street bird can teach us about diagnostics.
## The 2015 breast cancer study
In 2015, a team led by Richard Levenson at the University of California, Davis, and Edward Wasserman at the University of Iowa published a landmark paper in PLOS ONE. They trained pigeons to tell benign from malignant breast tissue samples using operant conditioning, a standard behavioral training method where correct responses get rewarded with food.
Each pigeon sat in a chamber with a touchscreen showing magnified biopsy images. Peck the right button for benign or malignant, get a food pellet. Get it wrong, get a brief timeout and a correction trial.
After two weeks of training, individual pigeons hit about 85% accuracy. Then the researchers pooled the decisions of four pigeons using "flock-sourcing" (basically a majority vote), and accuracy went up to 99%, which is what you'd expect from trained human pathologists.
The pigeons weren't just memorizing the training images either. Shown completely new tissue samples, they still did well. That generalization is the difference between real visual discrimination and rote learning.
## What worked and what didn't
The study put pigeons through several tasks, and the results showed clear limits.
Pathology slides were their strongest area. They handled different magnifications, color or no color, and even image compression. Each of these caused an initial dip in performance that more training fixed.
Mammogram microcalcifications also worked. These are tiny calcium deposits that can signal early breast cancer, showing up as small white specks on a busy background. The researchers pointed out that this is close to something pigeons do naturally: finding seeds on the ground, a skill evolution has been tuning for millions of years. Pigeons reached about 85% accuracy on familiar images and 72% on new ones, comparable to radiology residents.
```mermaid
xychart-beta
    title "Pigeon accuracy by task (%)"
    x-axis ["Slides, one bird", "Slides, flock of 4", "Microcalc, familiar", "Microcalc, novel"]
    y-axis "Accuracy %" 0 --> 100
    bar [85, 99, 85, 72]
```
Mammographic mass classification, telling suspicious lumps from normal tissue, was too hard. The pigeons could memorize specific images but couldn't generalize to new ones. This task is notoriously hard even for experienced radiologists. It takes an understanding of subtle density differences and surrounding anatomy that apparently goes beyond what pigeon vision can pull out.
## Why pigeons?
It's less random than it sounds. Pigeons and humans share a surprising number of visual traits. Both have excellent color vision, sharp acuity, and the ability to process complex visual patterns. Decades of research show pigeons can categorize photographs, tell individual human faces apart, recognize letters of the alphabet, and even distinguish paintings by Monet from Picasso.
Edward Wasserman, who has spent his career studying pigeon cognition at the University of Iowa, had already shown that pigeons and humans have functionally similar visual short-term memory. When Levenson heard about that work, he wondered if pigeons could apply those skills to pathology, a field where human experts spend years training their eyes to catch subtle patterns.
Pigeon vision runs through two main pathways: the tectofugal pathway (local feature processing) and the thalamofugal pathway (more global spatial processing). Having both gives them a lot of flexibility in visual categorization.
## From slides to CT scans
It didn't stop at breast cancer slides. In February 2026, Muhammad Qadri and colleagues published a study in *Animal Cognition* that extended the pigeon model to a different kind of imaging: multi-slice CT scans.
They showed six pigeons short "movies" of sequential CT slices, some with solid lung nodules and some with healthy tissue. Using a go/no-go setup (peck when you see something abnormal, hold still when you don't), the pigeons learned to detect the nodules. They also generalized to new examples with different nodule sizes and locations, so they were picking up on real visual features of the nodules rather than memorizing images.
That's a big step. CT scans are a different problem from static pathology slides. The information is spread across multiple slices, so the observer has to combine what it sees across a sequence. Pigeons handling that means their visual processing is more sophisticated than people assumed.
## What this actually means for medicine
Nobody is suggesting pigeons replace radiologists. The value of this research is elsewhere.
First, it's a window into visual perception. Seeing where pigeons succeed and fail shows which visual features matter for accurate diagnosis. If a pigeon can spot microcalcifications but not masses, that tells you something basic about what each task demands.
Second, pigeons could act as stand-in observers for testing and calibrating imaging technology. New imaging hardware, software, or processing algorithms need lots of testing with observers who give consistent, reproducible results. Pigeons are cheaper, easier to get, and possibly more consistent than recruiting clinicians for "relatively mundane tasks," as the original paper provocatively put it.
Third, it ties into AI in medical imaging. A 2024 study in *Bioinspiration & Biomimetics* used computational models to explore why pigeons succeed at histopathology but fail at radiology. The researchers found that transfer learning, where visual features learned from natural images get reused on medical ones, could explain the pattern. Deep learning models use the same principle for medical image classification, so pigeons and neural networks may be solving these problems in similar ways.
## The limits of bird brains
Pigeons can't read a patient's history, connect imaging findings with symptoms, recommend treatment, or explain their reasoning. Their contribution is purely perceptual: give them an image and they can learn to sort it into categories very accurately.
That's what makes them a useful model. Pigeon studies strip out all the higher-level thinking a human radiologist brings and isolate raw visual discrimination. When a pigeon fails at a task humans find easy, the task probably depends on something beyond pattern matching, like spatial reasoning, context, or abstract inference.
When pigeons succeed at a task that takes humans years to learn, the task is mostly pattern recognition, and evolution has been tuning that in visual systems for hundreds of millions of years.
## A humbling reminder
A bird most people write off as a flying rat can match expert human performance on tasks that take years of medical training. That's humbling. It's also reassuring, because it means the visual patterns of disease are real and detectable by any capable enough visual system, biological or artificial.
Next time you see a pigeon pecking at crumbs on the sidewalk, remember that the same visual skills, in a lab, can spot cancer with 99% accuracy. The machinery is there. It just needs the right training.
## References
1. Levenson, R. M., Krupinski, E. A., Navarro, V. M., & Wasserman, E. A. (2015). Pigeons (Columba livia) as trainable observers of pathology and radiology breast cancer images. *PLOS ONE*, 10(11), e0141357. [https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0141357](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0141357)
2. Qadri, M. A. J., et al. (2026). An animal model of radiological medical image reading: detection of lung abnormalities in multi-slice CT by pigeons (Columba livia). *Animal Cognition*. [https://link.springer.com/article/10.1007/s10071-026-02048-2](https://link.springer.com/article/10.1007/s10071-026-02048-2)
3. Cook, R. G., Qadri, M. A. J., & Keller, A. M. (2024). The pigeon as a model of complex visual processing and category learning. *PMC*. [https://pmc.ncbi.nlm.nih.gov/articles/PMC10903219/](https://pmc.ncbi.nlm.nih.gov/articles/PMC10903219/)
4. Tummala, S., et al. (2024). Transfer learning may explain pigeons' ability to detect cancer in histopathology. *Bioinspiration & Biomimetics*. [https://iopscience.iop.org/article/10.1088/1748-3190/ad6825](https://iopscience.iop.org/article/10.1088/1748-3190/ad6825)
5. Gibson, B. M., Wasserman, E. A., & Luck, S. J. (2011). Qualitative similarities in the visual short-term memory of pigeons and people. *PMC*. [https://pmc.ncbi.nlm.nih.gov/articles/PMC3213693/](https://pmc.ncbi.nlm.nih.gov/articles/PMC3213693/)
