import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import './App.css'

// Converts an error into readable text so it can be displayed to the user.
function getErrorMessage(error) {
  return error instanceof Error ? error.message : String(error)
}

function App() {
  // Stores the list of surveys retrieved from the database.
  const [surveys, setSurveys] = useState([])

  // Stores the title currently being entered into the creation input.
  const [newSurveyTitle, setNewSurveyTitle] = useState('')

  // Tracks which survey the user has currently opened.
  const [selectedSurvey, setSelectedSurvey] = useState(null)

  // Stores the text entered into the survey search bar.
  const [searchTerm, setSearchTerm] = useState('')

  // Stores error messages that need to be displayed.
  const [error, setError] = useState('')

  // Tracks whether surveys are currently being loaded from Supabase.
  const [isLoading, setIsLoading] = useState(true)

  // Prevents users from repeatedly clicking Create Survey while it is processing.
  const [isCreating, setIsCreating] = useState(false)

  // Runs once when the application first loads.
  // Retrieves previously saved surveys from the Supabase database.
  useEffect(() => {
    // Tracks whether the component is still active.
    let isActive = true

    async function loadSurveys() {
      // Checks whether Supabase has been configured.
      if (!supabase) {
        if (isActive) {
          setIsLoading(false)
        }
        return
      }

      try {
        // Requests survey information from the polls database table.
        // Orders surveys by creation date, with newest surveys first.
        const { data, error: loadError } = await supabase
          .from('polls')
          .select('id, title, created_at, poll_date')
          .order('created_at', { ascending: false })

        // Stops execution if Supabase returns an error.  
        if (loadError) throw loadError

        // Prevents updating the state if the component is no longer active.
        if (!isActive) return

        // Converts the database results into the format used by the application.
        setSurveys([
          ...(data ?? []).map((poll) => ({
            id: poll.id,
            title: poll.title,
            date:
              poll.poll_date ??
              new Date(poll.created_at).toLocaleDateString(),
          })),
        ])
      } catch (loadError) {
        // Displays any database errors.
        if (isActive) setError(getErrorMessage(loadError))
      } finally {
        // Stops displaying the loading message.
        if (isActive) setIsLoading(false)
      }
    }

    // Starts loading the surveys.
    loadSurveys()

    // Cleanup function that runs when the component unmounts.
    return () => {
      isActive = false
    }
  }, [])

  // Creates a new survey and saves it to Supabase.
  async function createSurvey() {
    // Indicates that survey creation is in progress.
    setIsCreating(true)

    // Clears any previous error messages.
    setError('')

    // Checks whether Supabase is configured.
    if (!supabase) {
      setError(
        'Add your Supabase project URL and publishable key to questionnaire/.env.local, then restart the dev server.'
      )
      setIsCreating(false)
      return
    }

    // Starts numbering unnamed surveys at 1.
    let unnamedNumber = 1

    // Finds the next available unnamed survey number.
    // Prevents duplicate names such as Unnamed Survey 1.
    while (
      surveys.some(
        (survey) => survey.title === `Unnamed Survey ${unnamedNumber}`
      )
    ) {
      unnamedNumber++
    }

    // Uses the entered title or automatically generates an unnamed title.
    const title =
      newSurveyTitle.trim() || `Unnamed Survey ${unnamedNumber}`

    try {
      // Inserts the new survey into the Supabase polls table.
      // Returns the newly created survey's information.
      const { data, error: insertError } = await supabase
        .from('polls')
        .insert({ title })
        .select('id, title, created_at, poll_date')
        .single()

      // Stops execution if the database returns an error.  
      if (insertError) throw insertError

      // Formats the newly created survey for the application.
      const createdSurvey = {
        id: data.id,
        title: data.title,
        date:
          data.poll_date ?? new Date(data.created_at).toLocaleDateString(),
      }

      // Adds the new survey to the beginning of the survey list.
      setSurveys((currentSurveys) => [createdSurvey, ...currentSurveys])

      // Clears the title input after successful creation.
      setNewSurveyTitle('')

      // Automatically opens the newly created survey.
      setSelectedSurvey(createdSurvey)
    } catch (requestError) {
      // Displays errors encountered during survey creation.
      setError(getErrorMessage(requestError))
    } finally {
      // Re-enables the Create Survey button.
      setIsCreating(false)
    }
  }

  // Deletes a survey from the Supabase database.
  async function deleteSurvey(id) {
    // Clears previous error messages.
    setError('')
    // Checks whether Supabase is configured.
    if (!supabase) {
      setError(
        'Add your Supabase project URL and publishable key to questionnaire/.env.local, then restart the dev server.'
      )
      return
    }

    try {
      // Finds the survey with the matching ID and deletes it from the database.
      const { error: deleteError } = await supabase
        .from('polls')
        .delete()
        .eq('id', id)

      // Stops execution if the database returns an error.
      if (deleteError) throw deleteError

      // Removes the deleted survey from the application's displayed list.
      setSurveys((currentSurveys) =>
        currentSurveys.filter((survey) => survey.id !== id)
      )
    } catch (deleteError) {
      // Displays any errors encountered during deletion.
      setError(getErrorMessage(deleteError))
    }
  }

  // Removes extra spaces and converts the search text to lowercase.
  // This makes searching case-insensitive.  
  const normalizedSearchTerm = searchTerm.trim().toLowerCase()

  // Filters surveys so only titles containing the search text are displayed.
  const filteredSurveys = surveys.filter((survey) =>
    survey.title.toLowerCase().includes(normalizedSearchTerm)
  )

  return (
    <div className="app">
      {/* Displays the survey builder when a survey is selected. */}
      {selectedSurvey ? (
        
        <div className="build-page">
          
          {/* Left sidebar containing available question types. */}
          <aside className="question-sidebar">
            <h2>Question Types</h2>

            <div className="question-type-list">
              <div className="question-type">
                <span>◯</span> Radio
              </div>

              <div className="question-type">
                <span>□</span> Multi
              </div>

              <div className="question-type">
                <span>☆</span> Star
              </div>

              <div className="question-type">
                <span>↔</span> Scale
              </div>

              <div className="question-type">
                <span>↕</span> Ranking
              </div>

              <div className="question-type">
                <span>⊞</span> Matrix
              </div>

              <div className="question-type">
                <span>▣</span> Square Select
              </div>

              <div className="question-type">
                <span>▱</span> Input
              </div>

              <div className="question-type">
                <span>▤</span> Text Area
              </div>

              <div className="question-type">
                <span>☆</span> Media
              </div>

              <div className="question-type">
                <span>―</span> Separator
              </div>
            </div>
          </aside>

          {/* Main survey editing workspace. */}
          <main className="survey-workspace">

            {/* Survey title and last modified date. */}
            <div className="survey-header">
              <h1>{selectedSurvey.title}</h1>
              <p>Last modified: {selectedSurvey.date}</p>
            </div>

            {/* Displays the first survey question. */}
            <div className="survey-question">
              <h2>Question 1</h2>

              {selectedSurvey.question ? (
                <>
                  <h3>{selectedSurvey.question}</h3>

                  <div className="survey-options">
                    {selectedSurvey.options?.map((option) => (
                      <div className="survey-option" key={option}>
                        <span className="radio-circle"></span>
                        {option}
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <p>Your question will appear here.</p>
              )}
            </div>

            {/* Main editing area. */}
            <div className="survey-edit-area">

              {/* Large editing section. */}
              <div className="survey-edit-box">
              </div>

              {/* Two bottom sections. */}
              <div className="survey-bottom-boxes">

                <div className="survey-action-box">
                </div>

                <div className="survey-action-box">
                  <span className="delete-icon">🗑</span>
                </div>

              </div>
            </div>

            {/* Returns to the survey library. */}
            <button
              className="survey-back-button"
              onClick={() => setSelectedSurvey(null)}
            >
              ← Back
            </button>

          </main>
        </div>
        // <div className="build-page">
        //   {/* Returns the user to the survey library. */}
        //   <button onClick={() => setSelectedSurvey(null)}>
        //     Back to Survey Library
        //   </button>

        //   {/* Displays the selected survey's title and date. */}
        //   <h1>{selectedSurvey.title}</h1>
        //   <p>Last modified: {selectedSurvey.date}</p>

        //   {/* Displays the survey question and options if they exist. */}
        //   {selectedSurvey.question ? (
        //     <>
        //       <h2>{selectedSurvey.question}</h2>
        //       <ul>
        //         {selectedSurvey.options.map((option) => (
        //           <li key={option}>{option}</li>
        //         ))}
        //       </ul>
        //     </>
        //   ) : (
        //     <>
        //       {/* Placeholder for the survey editing interface. */}
        //       <h2>Survey Builder</h2>
        //       <p>Your survey editing workspace will go here.</p>
        //     </>
        //   )}
        // </div>
      ) : (
        <>
          {/* Main heading and welcome message. */}
          <h1>Questionnaire?!</h1>
          <p>Welcome to your survey platform!</p>

          {/* Input field and button used to create new surveys. */}
          <div className="create-survey">
            <input
              type="text"
              placeholder="Enter survey title"
              value={newSurveyTitle}
              // Updates the survey title whenever the user types.
              onChange={(event) => setNewSurveyTitle(event.target.value)}
            />

            {/* Calls createSurvey when clicked. */}
            <button onClick={createSurvey} disabled={isCreating}>
              {isCreating ? 'Creating...' : 'Create Survey'}
            </button>
          </div>

          {/* Displays database errors and loading status when applicable. */}
          {error && <p role="alert">{error}</p>}
          {isLoading && <p>Loading saved polls...</p>}

          {/* Search input used to filter existing surveys. */}
          <div className="search-surveys">
            <input
              type="search"
              aria-label="Search surveys"
              placeholder="Search your surveys..."
              value={searchTerm}
              // Updates the search term as the user types.
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>

          {/* Displays all surveys that match the search. */}
          <div className="survey-list">
            <div className="survey-grid">
              {filteredSurveys.map((survey) => (
                <SurveyCard
                  key={survey.id}
                  title={survey.title}
                  date={survey.date}
                  // Passes the selected survey's ID to the deletion function.
                  deleteSurvey={() => deleteSurvey(survey.id)}
                  // Opens the selected survey.
                  openSurvey={() => setSelectedSurvey(survey)}
                />
              ))}
            </div>

            {/* Displays a message when no surveys match the search. */}
            {!isLoading && filteredSurveys.length === 0 && (
              <p>No surveys match your search.</p>
            )}
          </div>
        </>
      )}
    </div>
  )
}

// Individual survey card component.
// Receives the survey title, date, and action functions as props.
function SurveyCard({ title, date, deleteSurvey, openSurvey }) {

  // Handles survey deletion after asking the user for confirmation.
  function handleDelete() {
    if (window.confirm('Are you sure you want to delete this survey?')) {
      deleteSurvey()
    }
  }

  return (
    <div className="survey-card">
      {/* Displays the survey title and last modified date. */}
      <h2>{title}</h2>
      <p>Last modified: {date}</p>

      {/* Opens the survey when clicked. */}
      <button className="open-button" onClick={openSurvey}>
        Open Survey
      </button>

      {/* Requests confirmation before deleting the survey. */}
      <button className="delete-button" onClick={handleDelete}>
        Delete
      </button>
    </div>
  )
}

// Makes the App component available to the rest of the application.
export default App
