// Point d’entrée : assemble les fonctionnalités de l’application.
import { initializeGrading } from "./features/grading/grading.js";
import { initializeTimer } from "./features/timer/timer.js";
import { initializeNavigation } from "./features/navigation/navigation.js";

initializeGrading();
initializeTimer();
initializeNavigation();
