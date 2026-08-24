import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAssessment, useSubmitAssessment } from '../../hooks/useAuth';
import { Clock, CheckCircle, XCircle, ArrowRight, ArrowLeft } from 'lucide-react';
import Loader from '../../components/common/Loader';
import toast from 'react-hot-toast';

const TakeAssessment = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: assessment, isLoading } = useAssessment(id);
  const submitMutation = useSubmitAssessment();

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState(null);

  // Countdown timer
  useEffect(() => {
    if (!assessment) return;

    const endTime = new Date(assessment.deadlineEnd).getTime();
    const timer = setInterval(() => {
      const now = Date.now();
      const diff = endTime - now;

      if (diff <= 0) {
        clearInterval(timer);
        setTimeLeft(0);
        handleSubmit();
        return;
      }

      setTimeLeft(diff);
    }, 1000);

    return () => clearInterval(timer);
  }, [assessment]);

  const formatTime = (ms) => {
    const hours = Math.floor(ms / 3600000);
    const minutes = Math.floor((ms % 3600000) / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleAnswer = (questionIndex, optionIndex) => {
    setAnswers((prev) => ({ ...prev, [questionIndex]: optionIndex }));
  };

  const handleSubmit = async () => {
    if (submitted) return;

    const answerArray = Object.entries(answers).map(([questionIndex, selectedOptionIndex]) => ({
      questionIndex: parseInt(questionIndex),
      selectedOptionIndex,
    }));

    if (answerArray.length === 0) {
      toast.error('Please answer at least one question');
      return;
    }

    setSubmitted(true);
    try {
      const result = await submitMutation.mutateAsync({
        assessmentId: id,
        answers: answerArray,
      });
      setResult(result);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit');
      setSubmitted(false);
    }
  };

  if (isLoading) return <Loader text="Loading assessment..." />;
  if (!assessment) return <div className="page-container">Assessment not found</div>;

  if (result) {
    return (
      <div className="page-container max-w-2xl mx-auto">
        <div className="card text-center py-8">
          {result.passed ? (
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          ) : (
            <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          )}
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            {result.passed ? 'Congratulations!' : 'Keep Learning!'}
          </h2>
          <p className="text-gray-600 mb-6">
            {result.passed
              ? 'You passed the assessment!'
              : 'You did not pass this time. Review the material and try again.'}
          </p>
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-2xl font-bold text-primary-600">{result.score}</p>
              <p className="text-sm text-gray-500">Score</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-2xl font-bold text-primary-600">{result.totalMarks}</p>
              <p className="text-sm text-gray-500">Total</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-2xl font-bold text-primary-600">{result.percentage}%</p>
              <p className="text-sm text-gray-500">Percentage</p>
            </div>
          </div>
          <button onClick={() => navigate(-1)} className="btn-primary">
            Back to Course
          </button>
        </div>
      </div>
    );
  }

  const questions = assessment.questions || [];
  const question = questions[currentQuestion];

  return (
    <div className="page-container max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900">{assessment.title}</h1>
          <p className="text-sm text-gray-500">
            Question {currentQuestion + 1} of {questions.length}
          </p>
        </div>
        {timeLeft !== null && (
          <div className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
            timeLeft < 300000 ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'
          }`}>
            <Clock className="w-5 h-5" />
            <span className="font-mono font-bold">{formatTime(timeLeft)}</span>
          </div>
        )}
      </div>

      {/* Progress */}
      <div className="w-full bg-gray-200 rounded-full h-2 mb-6">
        <div
          className="bg-primary-600 h-2 rounded-full transition-all"
          style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
        />
      </div>

      {/* Question */}
      {question && (
        <div className="card">
          <h2 className="text-lg font-medium text-gray-900 mb-4">{question.questionText}</h2>
          <div className="space-y-3">
            {question.options.map((option, idx) => (
              <label
                key={idx}
                className={`flex items-center gap-3 p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                  answers[currentQuestion] === idx
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <input
                  type="radio"
                  name={`question-${currentQuestion}`}
                  checked={answers[currentQuestion] === idx}
                  onChange={() => handleAnswer(currentQuestion, idx)}
                  className="sr-only"
                />
                <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  answers[currentQuestion] === idx
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 text-gray-600'
                }`}>
                  {String.fromCharCode(65 + idx)}
                </span>
                <span className="text-gray-700">{option}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Navigation */}
      <div className="flex justify-between mt-6">
        <button
          onClick={() => setCurrentQuestion((prev) => Math.max(0, prev - 1))}
          disabled={currentQuestion === 0}
          className="btn-secondary flex items-center gap-1 disabled:opacity-50"
        >
          <ArrowLeft className="w-4 h-4" /> Previous
        </button>

        {currentQuestion === questions.length - 1 ? (
          <button
            onClick={handleSubmit}
            disabled={submitted || submitMutation.isPending}
            className="btn-success flex items-center gap-1"
          >
            {submitMutation.isPending ? 'Submitting...' : 'Submit Assessment'}
          </button>
        ) : (
          <button
            onClick={() => setCurrentQuestion((prev) => Math.min(questions.length - 1, prev + 1))}
            className="btn-primary flex items-center gap-1"
          >
            Next <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};

export default TakeAssessment;
