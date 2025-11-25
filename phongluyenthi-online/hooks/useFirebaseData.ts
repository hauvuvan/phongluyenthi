import { useState, useEffect, useCallback } from 'react';
import { db, authService } from '../services/firebase';
import { Exam, AppUser, ExamResult } from '../types';

export const useData = () => {
  const [exams, setExams] = useState<Exam[]>([]);
  const [appUsers, setAppUsers] = useState<AppUser[]>([]);
  const [results, setResults] = useState<ExamResult[]>([]);
  const [loading, setLoading] = useState(true);

  // Data Fetching Function
  const fetchData = useCallback(async () => {
    try {
      // Add a small delay to ensure DB connection is ready on first load
      const [fetchedExams, fetchedUsers, fetchedResults] = await Promise.all([
        db.exams.find(),
        db.users.find(),
        db.results.find()
      ]);
      
      setExams(fetchedExams);
      setAppUsers(fetchedUsers);
      setResults(fetchedResults);
    } catch (e) {
      console.error("Failed to fetch data", e);
    } finally {
        setLoading(false);
    }
  }, []);

  // Initial Load & Event Listeners for "Real-time" updates
  useEffect(() => {
    fetchData();

    // Listen for local DB changes (simulating real-time sockets)
    const handleExamChange = () => db.exams.find().then(setExams);
    const handleUserChange = () => db.users.find().then(setAppUsers);
    const handleResultChange = () => db.results.find().then(setResults);

    // DB Name is 'PhongLuyenThi_DB', so lowercase event string is 'phongluyenthi_db'
    window.addEventListener('db-change-phongluyenthi_db_exams', handleExamChange);
    window.addEventListener('db-change-phongluyenthi_db_users', handleUserChange);
    window.addEventListener('db-change-phongluyenthi_db_results', handleResultChange);

    return () => {
      window.removeEventListener('db-change-phongluyenthi_db_exams', handleExamChange);
      window.removeEventListener('db-change-phongluyenthi_db_users', handleUserChange);
      window.removeEventListener('db-change-phongluyenthi_db_results', handleResultChange);
    };
  }, [fetchData]);

  // CRUD Actions - Mapped to DB Service
  const addExam = async (exam: Exam) => {
      await db.exams.insertOne(exam);
  };
  const updateExam = async (exam: Exam) => {
      await db.exams.updateOne(exam.id, exam);
  };
  const deleteExam = async (id: string) => {
      await db.exams.deleteOne(id);
  };

  const addAppUser = async (userData: Omit<AppUser, 'id'>) => {
      // @ts-ignore
      return await authService.register(userData);
  };
  const updateAppUser = async (userData: AppUser) => {
      await db.users.updateOne(userData.id, userData);
  };
  const deleteAppUser = async (id: string) => {
      await db.users.deleteOne(id);
  };

  const addResult = async (result: Omit<ExamResult, 'id'>) => {
      // @ts-ignore
      await db.results.insertOne(result);
  };

  return { 
    exams, appUsers, results, loading, 
    addExam, updateExam, deleteExam, 
    addAppUser, updateAppUser, deleteAppUser,
    addResult 
  };
};

// Maintain compatibility if other files import it as useFirebaseData
export const useFirebaseData = useData;