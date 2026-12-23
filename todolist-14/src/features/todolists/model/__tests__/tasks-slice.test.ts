import { beforeEach, expect, test } from "vitest"
import { createTaskTC, deleteTaskTC, tasksReducer, updateTaskTC, type TasksState } from "../tasks-slice"
import { createTodolistTC, deleteTodolistTC } from "../todolists-slice"
import { TaskPriority, TaskStatus } from "@/common/enums"

let startState: TasksState = {}

const taskDefaultValues = {
  deadline: null,
  addedAt: "",
  updatedAt: "",
  startDate: null,
  priority: TaskPriority.Low,
  order: 0,
}

beforeEach(() => {
  startState = {
    todolistId1: [
      {
        id: "1",
        title: "CSS",
        status: TaskStatus.New,
        todolistId: "todolistId1",
        ...taskDefaultValues,
      },
      {
        id: "2",
        title: "JS",
        status: TaskStatus.Completed,
        todolistId: "todolistId1",
        ...taskDefaultValues,
      },
      {
        id: "3",
        title: "React",
        status: TaskStatus.New,
        todolistId: "todolistId1",
        ...taskDefaultValues,
      },
    ],
    todolistId2: [
      {
        id: "1",
        title: "bread",
        status: TaskStatus.New,
        todolistId: "todolistId2",
        ...taskDefaultValues,
      },
      {
        id: "2",
        title: "milk",
        status: TaskStatus.Completed,
        todolistId: "todolistId2",
        ...taskDefaultValues,
      },
      {
        id: "3",
        title: "tea",
        status: TaskStatus.New,
        todolistId: "todolistId2",
        ...taskDefaultValues,
      },
    ],
  }
})

test("correct task should be deleted", () => {
  const endState = tasksReducer(
    startState,
    deleteTaskTC.fulfilled({ todolistId: "todolistId2", taskId: "2" }, "requestId", {
      todolistId: "todolistId2",
      taskId: "2",
    }),
  )

  expect(endState).toEqual({
    todolistId1: [
      { id: "1", title: "CSS", status: TaskStatus.New, todolistId: "todolistId1", ...taskDefaultValues },
      { id: "2", title: "JS", status: TaskStatus.Completed, todolistId: "todolistId1", ...taskDefaultValues },
      { id: "3", title: "React", status: TaskStatus.New, todolistId: "todolistId1", ...taskDefaultValues },
    ],
    todolistId2: [
      { id: "1", title: "bread", status: TaskStatus.New, todolistId: "todolistId2", ...taskDefaultValues },
      { id: "3", title: "tea", status: TaskStatus.New, todolistId: "todolistId2", ...taskDefaultValues },
    ],
  })
})

test("correct task should be created at correct array", () => {
  const newTask = { id: "4", title: "juice", status: TaskStatus.New, todolistId: "todolistId2", ...taskDefaultValues }
  const endState = tasksReducer(
    startState,
    createTaskTC.fulfilled({ task: newTask }, "requestId", { todolistId: "todolistId2", title: "juice" }),
  )

  expect(endState.todolistId1.length).toBe(3)
  expect(endState.todolistId2.length).toBe(4)
  expect(endState.todolistId2[0].id).toBe("4")
  expect(endState.todolistId2[0].title).toBe("juice")
  expect(endState.todolistId2[0].status).toBe(TaskStatus.New)
})

test("correct task should change its status", () => {
  const updateStatus = { status: TaskStatus.New }
  const updateTask = {
    id: "2",
    title: "milk",
    status: updateStatus.status,
    todolistId: "todolistId2",
    ...taskDefaultValues,
  }
  const endState = tasksReducer(
    startState,
    updateTaskTC.fulfilled({ task: updateTask }, "requestId", {
      todolistId: "todolistId2",
      taskId: "2",
      domainModel: updateStatus,
    }),
  )

  expect(endState.todolistId2[1].status).toBe(TaskStatus.New)
  expect(endState.todolistId1[1].status).toBe(TaskStatus.Completed)
})

test("correct task should change its title", () => {
  const newTitle = "coffee"
  const updateTask = {
    id: "2",
    title: newTitle,
    status: TaskStatus.Completed,
    todolistId: "todolistId2",
    ...taskDefaultValues,
  }
  const endState = tasksReducer(
    startState,
    updateTaskTC.fulfilled({ task: updateTask }, "requestId", {
      todolistId: "todolistId2",
      taskId: "2",
      domainModel: { title: newTitle },
    }),
  )

  expect(endState.todolistId2[1].title).toBe("coffee")
  expect(endState.todolistId1[1].title).toBe("JS")
})

test("array should be created for new todolist", () => {
  const title = "New todolist"
  const newTodolist = { id: "todolistId3", title: title, addedAt: "", order: 0, filter: "all" }
  const endState = tasksReducer(startState, createTodolistTC.fulfilled({ todolist: newTodolist }, "requestId", title))

  const keys = Object.keys(endState)
  const newKey = keys.find((k) => k !== "todolistId1" && k !== "todolistId2")
  if (!newKey) {
    throw Error("New key should be added")
  }

  expect(keys.length).toBe(3)
  expect(endState[newKey]).toEqual([])
})

test("property with todolistId should be deleted", () => {
  const endState = tasksReducer(
    startState,
    deleteTodolistTC.fulfilled({ id: "todolistId2" }, "requestId", "todolistId2"),
  )

  const keys = Object.keys(endState)

  expect(keys.length).toBe(1)
  expect(endState["todolistId2"]).not.toBeDefined()
  // or
  expect(endState["todolistId2"]).toBeUndefined()
})
